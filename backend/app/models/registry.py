"""
Seedance Personal AI Studio — Model Registry

Plug-and-play model registry that manages available AI video models.
Models are registered by their adapter classes and can be loaded/unloaded
on demand.
"""

from typing import Optional
from app.models.base import BaseVideoModel, ModelInfo, ModelCapability


class ModelRegistry:
    """
    Central registry for all available video generation models.
    
    Supports plug-and-play model registration — new models are added
    by implementing BaseVideoModel and calling register().
    """

    def __init__(self):
        self._models: dict[str, BaseVideoModel] = {}
        self._active_model_id: Optional[str] = None

    def register(self, model: BaseVideoModel) -> None:
        """Register a model adapter in the registry."""
        info = model.get_info()
        self._models[info.id] = model
        print(f"[Registry] Registered model: {info.name} ({info.id})")

    def unregister(self, model_id: str) -> None:
        """Remove a model from the registry."""
        if model_id in self._models:
            del self._models[model_id]
            if self._active_model_id == model_id:
                self._active_model_id = None

    def get_model(self, model_id: str) -> Optional[BaseVideoModel]:
        """Get a model adapter by ID."""
        return self._models.get(model_id)

    def get_active_model(self) -> Optional[BaseVideoModel]:
        """Get the currently active (loaded) model."""
        if self._active_model_id:
            return self._models.get(self._active_model_id)
        return None

    async def activate_model(self, model_id: str, device: str = "cuda") -> bool:
        """
        Load a model, unloading the currently active one first.
        
        Args:
            model_id: ID of the model to activate
            device: Target device
            
        Returns:
            True if model was successfully loaded
        """
        model = self._models.get(model_id)
        if not model:
            raise ValueError(f"Model '{model_id}' not found in registry")

        # Unload current model first
        if self._active_model_id and self._active_model_id != model_id:
            await self.deactivate_model()

        # Load the new model
        try:
            await model.load(device)
            self._active_model_id = model_id
            print(f"[Registry] Activated model: {model_id}")
            return True
        except Exception as e:
            print(f"[Registry] Failed to activate {model_id}: {e}")
            raise

    async def deactivate_model(self) -> None:
        """Unload the currently active model."""
        if self._active_model_id:
            model = self._models.get(self._active_model_id)
            if model:
                await model.unload()
                print(f"[Registry] Deactivated model: {self._active_model_id}")
            self._active_model_id = None

    def list_models(self) -> list[dict]:
        """List all registered models with their metadata."""
        models = []
        for model_id, model in self._models.items():
            info = model.get_info()
            model_dict = info.to_dict()
            model_dict["is_active"] = model_id == self._active_model_id
            model_dict["is_loaded"] = model.is_loaded()
            models.append(model_dict)
        return models

    def list_models_for_capability(self, capability: ModelCapability) -> list[dict]:
        """List models that support a specific capability."""
        return [
            m for m in self.list_models()
            if capability.value in m["capabilities"]
        ]

    @property
    def active_model_id(self) -> Optional[str]:
        return self._active_model_id

    @property
    def registered_count(self) -> int:
        return len(self._models)


def create_default_registry() -> ModelRegistry:
    """
    Create a registry with all available model adapters registered.
    Models are imported lazily to avoid pulling in heavy dependencies
    if they're not installed.
    """
    registry = ModelRegistry()

    # Register Kling AI 1.5
    try:
        from app.models.kling import KlingAIModel
        registry.register(KlingAIModel())
    except ImportError:
        print("[Registry] Kling AI adapter not available")

    # Register Google Veo 2
    try:
        from app.models.veo import GoogleVeoModel
        registry.register(GoogleVeoModel())
    except ImportError:
        print("[Registry] Google Veo 2 adapter not available")

    # Register Seedance V1 Pro
    try:
        from app.models.seedance_engine import SeedanceV1ProModel
        registry.register(SeedanceV1ProModel())
    except ImportError:
        print("[Registry] Seedance V1 Pro adapter not available")

    # Register CogVideoX
    try:
        from app.models.cogvideo import CogVideoXModel
        registry.register(CogVideoXModel())
    except ImportError:
        print("[Registry] CogVideoX adapter not available (missing dependencies)")

    # Register Wan 2.1
    try:
        from app.models.wan import Wan21Model
        registry.register(Wan21Model())
    except ImportError:
        print("[Registry] Wan 2.1 adapter not available (missing dependencies)")

    # Register LTX Video
    try:
        from app.models.ltx import LTXVideoModel
        registry.register(LTXVideoModel())
    except ImportError:
        print("[Registry] LTX Video adapter not available (missing dependencies)")

    # Register Stable Video Diffusion
    try:
        from app.models.svd import SVDModel
        registry.register(SVDModel())
    except ImportError:
        print("[Registry] SVD adapter not available (missing dependencies)")

    # Register HunyuanVideo
    try:
        from app.models.hunyuan import HunyuanVideoModel
        registry.register(HunyuanVideoModel())
    except ImportError:
        print("[Registry] HunyuanVideo adapter not available (missing dependencies)")

    print(f"[Registry] {registry.registered_count} models registered")
    return registry


# Global registry singleton
model_registry = create_default_registry()
