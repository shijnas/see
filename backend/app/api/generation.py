"""
Seedance Personal AI Studio — Generation API Routes

REST endpoints for video generation, queue management, and task status.
"""

import uuid
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, Field
from typing import Optional

from app.core.queue import generation_queue
from app.core.prompt_enhancer import prompt_enhancer
from app.models.registry import model_registry
from app.models.base import GenerationRequest as ModelGenRequest
from app.config import config

router = APIRouter(prefix="/api/generate", tags=["Generation"])


# ── Request/Response Models ─────────────────────────────────────────────────

class GenerateRequest(BaseModel):
    """Video generation request from the frontend."""
    prompt: str
    negative_prompt: str = ""
    model_id: str = "cogvideox-2b"
    width: int = Field(default=832, ge=128, le=3840)
    height: int = Field(default=480, ge=128, le=2160)
    num_frames: int = Field(default=49, ge=8, le=240)
    fps: int = Field(default=24, ge=1, le=60)
    cfg_scale: float = Field(default=7.0, ge=1.0, le=30.0)
    num_inference_steps: int = Field(default=30, ge=1, le=100)
    seed: Optional[int] = None
    motion_strength: float = Field(default=0.7, ge=0.0, le=1.0)
    camera_motion: str = "static"
    style_preset: str = "cinematic"
    reference_image_path: Optional[str] = None
    enhance_prompt: bool = True
    project_id: Optional[str] = None


class EnhancePromptBody(BaseModel):
    prompt: str
    style_preset: str = "cinematic"
    camera_motion: str = "static"


class GenerateResponse(BaseModel):
    task_id: str
    status: str
    message: str


class TaskStatusResponse(BaseModel):
    task_id: str
    status: str
    progress: float
    current_step: int
    total_steps: int
    output_path: Optional[str] = None
    thumbnail_path: Optional[str] = None
    error_message: Optional[str] = None
    elapsed_seconds: float = 0.0
    eta_seconds: Optional[float] = None


# ── Endpoints ───────────────────────────────────────────────────────────────

@router.post("", response_model=GenerateResponse)
@router.post("/", response_model=GenerateResponse)
async def submit_generation(request: GenerateRequest):
    """Submit a new video generation task to the queue."""
    print("Generate endpoint called")

    # Enhance prompt if requested
    enhanced_prompt = request.prompt
    if request.enhance_prompt:
        enhanced_prompt = prompt_enhancer.enhance(
            request.prompt,
            style_preset=request.style_preset,
            camera_motion=request.camera_motion,
        )

    # Build negative prompt
    negative = prompt_enhancer.get_negative_prompt(request.negative_prompt)

    # Add to generation queue
    task = await generation_queue.add_task(
        prompt=request.prompt,
        negative_prompt=negative,
        enhanced_prompt=enhanced_prompt,
        model_id=request.model_id,
        params={
            "width": request.width,
            "height": request.height,
            "num_frames": request.num_frames,
            "fps": request.fps,
            "cfg_scale": request.cfg_scale,
            "num_inference_steps": request.num_inference_steps,
            "seed": request.seed,
            "motion_strength": request.motion_strength,
            "camera_motion": request.camera_motion,
            "style_preset": request.style_preset,
            "reference_image_path": request.reference_image_path,
            "project_id": request.project_id,
        },
    )

    print(f"Task Created: {task.id}")

    return GenerateResponse(
        task_id=task.id,
        status="queued",
        message=f"Generation queued. Position: {generation_queue.pending_count}",
    )


@router.get("/queue/status")
async def get_queue_status():
    """Get the current queue status and all tasks."""
    return generation_queue.get_queue_status()


@router.get("/{task_id}", response_model=TaskStatusResponse)
async def get_task_status(task_id: str):
    """Get the status of a generation task."""
    task = generation_queue.get_task(task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    return TaskStatusResponse(
        task_id=task.id,
        status=task.status.value,
        progress=task.progress,
        current_step=task.current_step,
        total_steps=task.total_steps,
        output_path=task.output_path,
        thumbnail_path=task.thumbnail_path,
        error_message=task.error_message,
        elapsed_seconds=task.elapsed_seconds,
        eta_seconds=task.eta_seconds,
    )


@router.post("/{task_id}/cancel")
async def cancel_task(task_id: str):
    """Cancel a pending or running generation task."""
    success = await generation_queue.cancel_task(task_id)
    if not success:
        raise HTTPException(status_code=400, detail="Cannot cancel task")
    return {"status": "cancelling", "task_id": task_id}


@router.post("/enhance-prompt")
async def enhance_prompt_endpoint(
    body: Optional[EnhancePromptBody] = None,
    prompt: Optional[str] = Query(None),
    style_preset: str = Query("cinematic"),
    camera_motion: str = Query("static"),
):
    """Enhance a prompt with cinematic details (supports JSON body or query params)."""
    p = body.prompt if body else prompt
    s = body.style_preset if body else style_preset
    c = body.camera_motion if body else camera_motion

    if not p:
        raise HTTPException(status_code=400, detail="Prompt is required")

    enhanced = prompt_enhancer.enhance(p, s, c)
    negative = prompt_enhancer.get_negative_prompt()
    return {
        "original": p,
        "enhanced": enhanced,
        "negative_prompt": negative,
    }
