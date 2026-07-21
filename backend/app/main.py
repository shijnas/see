"""
Seedance Personal AI Studio — FastAPI Application Entry Point

Main server application with all routes, WebSocket handler,
CORS middleware, and lifecycle management.
"""

import json
from contextlib import asynccontextmanager

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.config import config
from app.db.database import db
from app.api.websocket import ws_manager
from app.core.queue import generation_queue
from app.core.gpu_monitor import gpu_monitor

# Import API routers
from app.api.generation import router as generation_router
from app.api.models import router as models_router
from app.api.projects import router as projects_router
from app.api.characters import router as characters_router
from app.api.settings import router as settings_router


# ── Application Lifecycle ───────────────────────────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Manage startup and shutdown events."""
    # Startup
    print("=" * 60)
    print("  SEEDANCE PERSONAL AI STUDIO — Backend Starting")
    print("=" * 60)

    # Create data directories
    config.ensure_directories()

    # Connect to database
    await db.connect()
    print("[DB] Connected to SQLite database")

    # Initialize GPU monitor
    gpu_available = gpu_monitor.initialize()
    if gpu_available:
        status = gpu_monitor.get_status()
        print(f"[GPU] {status.name} — {status.vram_total_mb}MB VRAM")
    else:
        print("[GPU] No NVIDIA GPU detected (CPU mode)")

    # Start generation queue worker
    from app.core.pipeline import pipeline
    generation_queue.set_generation_function(pipeline.run_task)
    await generation_queue.start()
    print("[Queue] Generation worker started")

    print(f"[Server] Listening on http://{config.host}:{config.port}")
    print("=" * 60)

    yield

    # Shutdown
    print("\n[Server] Shutting down...")
    await generation_queue.stop()
    gpu_monitor.shutdown()
    await db.disconnect()
    print("[Server] Goodbye!")


# ── Create FastAPI App ──────────────────────────────────────────────────────

app = FastAPI(
    title="Seedance Personal AI Studio",
    description="Private AI Video Generation Backend",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS — allow all origins (safe for local desktop app)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static files for serving generated outputs
config.ensure_directories()
app.mount("/outputs", StaticFiles(directory=str(config.outputs_dir)), name="outputs")
app.mount("/characters", StaticFiles(directory=str(config.characters_dir)), name="characters")


# ── Register API Routers ───────────────────────────────────────────────────

app.include_router(generation_router)
app.include_router(models_router)
app.include_router(projects_router)
app.include_router(characters_router)
app.include_router(settings_router)


# ── Core Endpoints ──────────────────────────────────────────────────────────

@app.get("/health")
async def health_check():
    """Health check endpoint for Electron to verify backend is running."""
    gpu_status = await gpu_monitor.get_status_async()
    return {
        "status": "ok",
        "version": "1.0.0",
        "gpu_available": gpu_status.available,
        "gpu_name": gpu_status.name,
        "queue_pending": generation_queue.pending_count,
    }


@app.get("/api/history")
async def get_generation_history(limit: int = 50, offset: int = 0):
    """Get generation history from database."""
    generations = await db.fetch_all(
        "SELECT * FROM generations ORDER BY created_at DESC LIMIT ? OFFSET ?",
        (limit, offset),
    )
    total = await db.fetch_one("SELECT COUNT(*) as count FROM generations")
    return {
        "generations": generations,
        "total": total["count"] if total else 0,
        "limit": limit,
        "offset": offset,
    }


@app.get("/api/prompt-history")
async def get_prompt_history(limit: int = 50, favorites_only: bool = False):
    """Get prompt history, optionally filtered to favorites."""
    query = "SELECT * FROM prompt_history"
    params: tuple = ()
    if favorites_only:
        query += " WHERE is_favorite = 1"
    query += " ORDER BY last_used_at DESC LIMIT ?"
    params = (limit,) if not favorites_only else (limit,)

    prompts = await db.fetch_all(query, params)
    return {"prompts": prompts}


@app.post("/api/prompt-history/favorite/{prompt_id}")
async def toggle_prompt_favorite(prompt_id: str):
    """Toggle the favorite status of a prompt."""
    prompt = await db.fetch_one(
        "SELECT is_favorite FROM prompt_history WHERE id = ?", (prompt_id,)
    )
    if not prompt:
        return {"error": "Not found"}
    new_val = 0 if prompt["is_favorite"] else 1
    await db.execute(
        "UPDATE prompt_history SET is_favorite = ? WHERE id = ?",
        (new_val, prompt_id),
    )
    return {"id": prompt_id, "is_favorite": bool(new_val)}


# ── WebSocket Handler ───────────────────────────────────────────────────────

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    """
    WebSocket endpoint for real-time communication with the Electron frontend.
    
    Events sent to client:
    - queue:task_added, queue:task_started, queue:task_progress
    - queue:task_completed, queue:task_failed, queue:task_cancelled
    - gpu:status (periodic)
    
    Commands from client:
    - ping → pong
    - get_gpu_status → gpu status response
    - get_queue_status → queue status response
    """
    await ws_manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            try:
                message = json.loads(data)
                action = message.get("action", "")

                if action == "ping":
                    await ws_manager.send_to(websocket, {"action": "pong"})

                elif action == "get_gpu_status":
                    status = await gpu_monitor.get_status_async()
                    await ws_manager.send_to(websocket, {
                        "event": "gpu:status",
                        **status.to_dict(),
                    })

                elif action == "get_queue_status":
                    await ws_manager.send_to(websocket, {
                        "event": "queue:status",
                        **generation_queue.get_queue_status(),
                    })

            except json.JSONDecodeError:
                await ws_manager.send_to(websocket, {"error": "Invalid JSON"})

    except WebSocketDisconnect:
        await ws_manager.disconnect(websocket)
