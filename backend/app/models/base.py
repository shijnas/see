"""
Seedance Personal AI Studio — Base Video Model Interface

Abstract base class defining the standard interface for all video
generation model adapters. New models must implement this interface.
"""

from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from enum import Enum
from typing import Any, Callable, Optional
from pathlib import Path


class ModelCapability(str, Enum):
    TEXT_TO_VIDEO = "text_to_video"
    IMAGE_TO_VIDEO = "image_to_video"
    VIDEO_TO_VIDEO = "video_to_video"
    VIDEO_EXTEND = "video_extend"


@dataclass
class ModelInfo:
    """Metadata about a video generation model."""

    id: str
    name: str
    description: str
    version: str = "1.0"
    capabilities: list[ModelCapability] = field(default_factory=list)
    default_width: int = 832
    default_height: int = 480
    default_num_frames: int = 49
    default_fps: int = 16
    max_width: int = 1280
    max_height: int = 720
    max_frames: int = 121
    min_vram_gb: float = 8.0
    recommended_vram_gb: float = 12.0
    supports_cfg: bool = True
    default_cfg: float = 7.0
    supports_motion_strength: bool = False
    huggingface_id: Optional[str] = None
    local_path: Optional[str] = None
    is_downloaded: bool = False
    file_size_gb: float = 0.0

    def to_dict(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "name": self.name,
            "description": self.description,
            "version": self.version,
            "capabilities": [c.value for c in self.capabilities],
            "default_width": self.default_width,
            "default_height": self.default_height,
            "default_num_frames": self.default_num_frames,
            "default_fps": self.default_fps,
            "max_width": self.max_width,
            "max_height": self.max_height,
            "max_frames": self.max_frames,
            "min_vram_gb": self.min_vram_gb,
            "recommended_vram_gb": self.recommended_vram_gb,
            "supports_cfg": self.supports_cfg,
            "default_cfg": self.default_cfg,
            "supports_motion_strength": self.supports_motion_strength,
            "huggingface_id": self.huggingface_id,
            "is_downloaded": self.is_downloaded,
            "file_size_gb": self.file_size_gb,
        }


@dataclass
class GenerationRequest:
    """Input parameters for video generation."""

    prompt: str
    negative_prompt: str = ""
    width: int = 832
    height: int = 480
    num_frames: int = 49
    fps: int = 16
    cfg_scale: float = 7.0
    num_inference_steps: int = 30
    seed: Optional[int] = None
    motion_strength: float = 0.7
    camera_motion: str = "static"
    style_preset: str = "cinematic"
    reference_image_path: Optional[str] = None
    init_video_path: Optional[str] = None
    output_dir: str = ""
    task_id: str = ""


@dataclass
class GenerationResult:
    """Output from video generation."""

    success: bool
    output_path: Optional[str] = None
    thumbnail_path: Optional[str] = None
    num_frames: int = 0
    fps: int = 16
    duration_seconds: float = 0.0
    seed_used: int = 0
    error_message: Optional[str] = None

    def to_dict(self) -> dict[str, Any]:
        return {
            "success": self.success,
            "output_path": self.output_path,
            "thumbnail_path": self.thumbnail_path,
            "num_frames": self.num_frames,
            "fps": self.fps,
            "duration_seconds": self.duration_seconds,
            "seed_used": self.seed_used,
            "error_message": self.error_message,
        }


class BaseVideoModel(ABC):
    """
    Abstract base class for video generation models.
    
    All model adapters must implement this interface to be registered
    in the model registry and used by the generation pipeline.
    """

    @abstractmethod
    def get_info(self) -> ModelInfo:
        """Return model metadata."""
        ...

    @abstractmethod
    async def load(self, device: str = "cuda") -> None:
        """
        Load the model into memory.
        
        Args:
            device: Target device ('cuda', 'cuda:0', 'cpu')
        """
        ...

    @abstractmethod
    async def unload(self) -> None:
        """Unload the model from memory and free GPU VRAM."""
        ...

    @abstractmethod
    async def generate(
        self,
        request: GenerationRequest,
        progress_callback: Optional[Callable[[int, int], None]] = None,
        cancel_check: Optional[Callable[[], bool]] = None,
    ) -> GenerationResult:
        """
        Generate a video from the given request.
        
        Args:
            request: Generation parameters
            progress_callback: Callback(current_step, total_steps) for progress updates
            cancel_check: Callable returning True if generation should be cancelled
            
        Returns:
            GenerationResult with output path and metadata
        """
        ...

    @abstractmethod
    def is_loaded(self) -> bool:
        """Check if the model is currently loaded in memory."""
        ...

    def supports_capability(self, capability: ModelCapability) -> bool:
        """Check if this model supports a specific capability."""
        return capability in self.get_info().capabilities
