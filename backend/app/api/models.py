"""
Seedance Personal AI Studio — Models API Routes

REST endpoints for model management: listing, activating, and getting model info.
"""

from fastapi import APIRouter, HTTPException

from app.models.registry import model_registry

router = APIRouter(prefix="/api/models", tags=["Models"])


@router.get("/")
async def list_models():
    """List all registered models with their metadata."""
    return {"models": model_registry.list_models()}


@router.get("/{model_id}")
async def get_model_info(model_id: str):
    """Get detailed info about a specific model."""
    model = model_registry.get_model(model_id)
    if not model:
        raise HTTPException(status_code=404, detail=f"Model '{model_id}' not found")
    info = model.get_info()
    result = info.to_dict()
    result["is_loaded"] = model.is_loaded()
    result["is_active"] = model_registry.active_model_id == model_id
    return result


@router.post("/{model_id}/activate")
async def activate_model(model_id: str, device: str = "cuda"):
    """Load a model into GPU memory, unloading any current model."""
    model = model_registry.get_model(model_id)
    if not model:
        raise HTTPException(status_code=404, detail=f"Model '{model_id}' not found")
    try:
        await model_registry.activate_model(model_id, device)
        return {"status": "activated", "model_id": model_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/deactivate")
async def deactivate_model():
    """Unload the currently active model."""
    await model_registry.deactivate_model()
    return {"status": "deactivated"}


@router.get("/active/info")
async def get_active_model():
    """Get info about the currently active model."""
    model = model_registry.get_active_model()
    if not model:
        return {"active_model": None}
    info = model.get_info()
    result = info.to_dict()
    result["is_loaded"] = True
    result["is_active"] = True
    return {"active_model": result}


@router.get("/presets/styles")
async def get_style_presets():
    """Get all available style presets."""
    from app.core.prompt_enhancer import prompt_enhancer
    return {"presets": prompt_enhancer.get_style_presets()}


@router.get("/presets/cameras")
async def get_camera_presets():
    """Get all available camera motion presets."""
    from app.core.prompt_enhancer import prompt_enhancer
    return {"presets": prompt_enhancer.get_camera_motions()}
