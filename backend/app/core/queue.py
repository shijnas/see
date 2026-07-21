"""
Seedance Personal AI Studio — Generation Queue Manager

Async task queue for video generation with WebSocket progress broadcasting,
task cancellation, and priority support.
"""

import asyncio
import gc
import time
import uuid
from enum import Enum
from dataclasses import dataclass, field
from typing import Any, Callable, Awaitable, Optional

from app.api.websocket import ws_manager


class TaskStatus(str, Enum):
    PENDING = "pending"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"


@dataclass
class GenerationTask:
    """Represents a single video generation task in the queue."""

    id: str = field(default_factory=lambda: str(uuid.uuid4()))
    prompt: str = ""
    negative_prompt: str = ""
    enhanced_prompt: str = ""
    model_id: str = ""
    params: dict = field(default_factory=dict)
    status: TaskStatus = TaskStatus.PENDING
    progress: float = 0.0
    current_step: int = 0
    total_steps: int = 0
    output_path: Optional[str] = None
    thumbnail_path: Optional[str] = None
    error_message: Optional[str] = None
    created_at: float = field(default_factory=time.time)
    started_at: Optional[float] = None
    completed_at: Optional[float] = None

    def to_dict(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "prompt": self.prompt,
            "negative_prompt": self.negative_prompt,
            "enhanced_prompt": self.enhanced_prompt,
            "model_id": self.model_id,
            "params": self.params,
            "status": self.status.value,
            "progress": self.progress,
            "current_step": self.current_step,
            "total_steps": self.total_steps,
            "output_path": self.output_path,
            "thumbnail_path": self.thumbnail_path,
            "error_message": self.error_message,
            "created_at": self.created_at,
            "started_at": self.started_at,
            "completed_at": self.completed_at,
        }

    @property
    def elapsed_seconds(self) -> float:
        if self.started_at is None:
            return 0.0
        end = self.completed_at or time.time()
        return round(end - self.started_at, 1)

    @property
    def eta_seconds(self) -> Optional[float]:
        if self.progress <= 0 or self.started_at is None:
            return None
        elapsed = time.time() - self.started_at
        remaining = (elapsed / self.progress) * (1.0 - self.progress)
        return round(remaining, 1)


class GenerationQueue:
    """
    Async generation queue with single-worker processing.
    Only one GPU-bound task runs at a time.
    """

    def __init__(self):
        self._queue: asyncio.Queue[GenerationTask] = asyncio.Queue()
        self._tasks: dict[str, GenerationTask] = {}
        self._current_task: Optional[GenerationTask] = None
        self._cancel_flag = False
        self._worker_task: Optional[asyncio.Task] = None
        self._generation_fn: Optional[Callable] = None

    def set_generation_function(self, fn: Callable) -> None:
        """Set the actual generation function to call for each task."""
        self._generation_fn = fn

    async def start(self) -> None:
        """Start the queue worker."""
        self._worker_task = asyncio.create_task(self._worker_loop())
        print("[Queue] Worker started")

    async def stop(self) -> None:
        """Stop the queue worker."""
        if self._worker_task:
            self._worker_task.cancel()
            try:
                await self._worker_task
            except asyncio.CancelledError:
                pass
            self._worker_task = None
        print("[Queue] Worker stopped")

    async def add_task(
        self,
        prompt: str,
        negative_prompt: str = "",
        enhanced_prompt: str = "",
        model_id: str = "",
        params: Optional[dict] = None,
    ) -> GenerationTask:
        """Add a new generation task to the queue."""
        task = GenerationTask(
            prompt=prompt,
            negative_prompt=negative_prompt,
            enhanced_prompt=enhanced_prompt,
            model_id=model_id,
            params=params or {},
        )
        self._tasks[task.id] = task
        await self._queue.put(task)

        await ws_manager.broadcast({
            "event": "queue:task_added",
            "task": task.to_dict(),
        })

        return task

    async def cancel_task(self, task_id: str) -> bool:
        """Cancel a pending or running task."""
        task = self._tasks.get(task_id)
        if not task:
            return False

        if task.status == TaskStatus.PENDING:
            task.status = TaskStatus.CANCELLED
            await ws_manager.broadcast({
                "event": "queue:task_cancelled",
                "task_id": task_id,
            })
            return True
        elif (
            task.status == TaskStatus.PROCESSING
            and self._current_task
            and self._current_task.id == task_id
        ):
            self._cancel_flag = True
            await ws_manager.broadcast({
                "event": "queue:task_cancelling",
                "task_id": task_id,
            })
            return True

        return False

    def get_task(self, task_id: str) -> Optional[GenerationTask]:
        """Get a task by ID."""
        return self._tasks.get(task_id)

    @property
    def current_task(self) -> Optional[GenerationTask]:
        return self._current_task

    @property
    def pending_count(self) -> int:
        return sum(
            1 for t in self._tasks.values() if t.status == TaskStatus.PENDING
        )

    def get_all_tasks(self) -> list[dict]:
        """Get all tasks sorted by creation time (newest first)."""
        sorted_tasks = sorted(
            self._tasks.values(), key=lambda t: t.created_at, reverse=True
        )
        return [t.to_dict() for t in sorted_tasks]

    def get_queue_status(self) -> dict:
        """Get current queue status summary."""
        return {
            "current_task": self._current_task.to_dict() if self._current_task else None,
            "pending_count": self.pending_count,
            "total_tasks": len(self._tasks),
            "tasks": self.get_all_tasks()[:20],  # Last 20 tasks
        }

    async def update_progress(
        self, task_id: str, progress: float, step: int, total: int
    ) -> None:
        """Update task progress and broadcast to clients."""
        task = self._tasks.get(task_id)
        if task:
            task.progress = progress
            task.current_step = step
            task.total_steps = total
            await ws_manager.broadcast({
                "event": "queue:task_progress",
                "task_id": task_id,
                "progress": progress,
                "step": step,
                "total": total,
                "eta_seconds": task.eta_seconds,
            })

    async def _worker_loop(self) -> None:
        """Main worker loop — processes one task at a time."""
        while True:
            try:
                task = await self._queue.get()

                # Skip cancelled tasks
                if task.status == TaskStatus.CANCELLED:
                    self._queue.task_done()
                    continue

                # Process the task
                self._current_task = task
                self._cancel_flag = False
                task.status = TaskStatus.PROCESSING
                task.started_at = time.time()

                await ws_manager.broadcast({
                    "event": "queue:task_started",
                    "task": task.to_dict(),
                })

                try:
                    if self._generation_fn:
                        result = await self._generation_fn(task, self._is_cancelled)
                        task.output_path = result.get("output_path")
                        task.thumbnail_path = result.get("thumbnail_path")

                    if self._cancel_flag:
                        task.status = TaskStatus.CANCELLED
                        await ws_manager.broadcast({
                            "event": "queue:task_cancelled",
                            "task_id": task.id,
                        })
                    else:
                        task.status = TaskStatus.COMPLETED
                        task.progress = 1.0
                        task.completed_at = time.time()
                        await ws_manager.broadcast({
                            "event": "queue:task_completed",
                            "task": task.to_dict(),
                        })

                except Exception as e:
                    task.status = TaskStatus.FAILED
                    task.error_message = str(e)
                    task.completed_at = time.time()
                    print(f"[Queue] Task {task.id} failed: {e}")
                    await ws_manager.broadcast({
                        "event": "queue:task_failed",
                        "task_id": task.id,
                        "error": str(e),
                    })

                finally:
                    self._current_task = None
                    self._queue.task_done()

                    # Cleanup GPU memory
                    try:
                        import torch
                        if torch.cuda.is_available():
                            torch.cuda.empty_cache()
                    except ImportError:
                        pass
                    gc.collect()

            except asyncio.CancelledError:
                break
            except Exception as e:
                print(f"[Queue] Worker error: {e}")
                await asyncio.sleep(1)

    def _is_cancelled(self) -> bool:
        """Check if current task should be cancelled."""
        return self._cancel_flag


# Global queue singleton
generation_queue = GenerationQueue()
