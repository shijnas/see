"""
Seedance Personal AI Studio — CogVideoX Model Adapter

Adapter for CogVideoX (2B and 5B) video generation models
from THUDM/Zhipu AI via HuggingFace diffusers.
"""

import asyncio
import gc
import random
from pathlib import Path
from typing import Callable, Optional

from app.models.base import (
    BaseVideoModel,
    GenerationRequest,
    GenerationResult,
    ModelCapability,
    ModelInfo,
)
from app.config import config


class CogVideoXModel(BaseVideoModel):
    """CogVideoX 2B text-to-video and image-to-video model adapter."""

    def __init__(self):
        self._pipe = None
        self._i2v_pipe = None
        self._device = "cuda"
        self._loaded = False

    def get_info(self) -> ModelInfo:
        return ModelInfo(
            id="cogvideox-2b",
            name="CogVideoX 2B",
            description="Lightweight video generation model from THUDM. Good balance of quality and speed. Supports text-to-video and image-to-video.",
            version="1.0",
            capabilities=[ModelCapability.TEXT_TO_VIDEO, ModelCapability.IMAGE_TO_VIDEO],
            default_width=720,
            default_height=480,
            default_num_frames=49,
            default_fps=8,
            max_width=1360,
            max_height=768,
            max_frames=49,
            min_vram_gb=8.0,
            recommended_vram_gb=12.0,
            supports_cfg=True,
            default_cfg=6.0,
            huggingface_id="THUDM/CogVideoX-2b",
            file_size_gb=5.5,
        )

    def is_loaded(self) -> bool:
        return self._loaded

    async def load(self, device: str = "cuda") -> None:
        """Load CogVideoX pipeline."""
        if self._loaded:
            return

        self._device = device
        loop = asyncio.get_event_loop()
        await loop.run_in_executor(None, self._load_sync)

    def _load_sync(self) -> None:
        """Synchronous model loading."""
        import torch
        from diffusers import CogVideoXPipeline

        print("[CogVideoX] Loading model...")
        self._pipe = CogVideoXPipeline.from_pretrained(
            "THUDM/CogVideoX-2b",
            torch_dtype=torch.bfloat16,
            cache_dir=str(config.cache_dir),
        )

        # Apply memory optimizations
        if config.enable_cpu_offload:
            self._pipe.enable_model_cpu_offload()
        else:
            self._pipe = self._pipe.to(self._device)

        if config.enable_vae_tiling:
            self._pipe.vae.enable_tiling()

        if config.enable_vae_slicing:
            self._pipe.vae.enable_slicing()

        self._loaded = True
        print("[CogVideoX] Model loaded successfully")

    async def unload(self) -> None:
        """Unload model and free memory."""
        if self._pipe:
            del self._pipe
            self._pipe = None
        if self._i2v_pipe:
            del self._i2v_pipe
            self._i2v_pipe = None
        self._loaded = False

        try:
            import torch
            if torch.cuda.is_available():
                torch.cuda.empty_cache()
        except ImportError:
            pass
        gc.collect()
        print("[CogVideoX] Model unloaded")

    async def generate(
        self,
        request: GenerationRequest,
        progress_callback: Optional[Callable[[int, int], None]] = None,
        cancel_check: Optional[Callable[[], bool]] = None,
    ) -> GenerationResult:
        """Generate video from text prompt."""
        if not self._loaded or not self._pipe:
            raise RuntimeError("Model not loaded. Call load() first.")

        loop = asyncio.get_event_loop()
        result = await loop.run_in_executor(
            None,
            lambda: self._generate_sync(request, progress_callback, cancel_check),
        )
        return result

    def _generate_sync(
        self,
        request: GenerationRequest,
        progress_callback: Optional[Callable[[int, int], None]],
        cancel_check: Optional[Callable[[], bool]],
    ) -> GenerationResult:
        """Synchronous generation."""
        import torch
        from diffusers.utils import export_to_video

        # Determine seed
        seed = request.seed if request.seed is not None else random.randint(0, 2**32 - 1)
        generator = torch.Generator(device="cpu").manual_seed(seed)

        total_steps = request.num_inference_steps

        def step_callback(pipe, step_index, timestep, callback_kwargs):
            if cancel_check and cancel_check():
                raise RuntimeError("Generation cancelled by user")
            if progress_callback:
                progress_callback(step_index + 1, total_steps)
            return callback_kwargs

        try:
            output = self._pipe(
                prompt=request.prompt,
                negative_prompt=request.negative_prompt or None,
                num_frames=request.num_frames,
                height=request.height,
                width=request.width,
                guidance_scale=request.cfg_scale,
                num_inference_steps=total_steps,
                generator=generator,
                callback_on_step_end=step_callback,
            )

            frames = output.frames[0]

            # Save output video
            output_dir = Path(request.output_dir or config.outputs_dir)
            output_dir.mkdir(parents=True, exist_ok=True)
            output_path = output_dir / f"{request.task_id}.mp4"

            export_to_video(frames, str(output_path), fps=request.fps)

            # Save thumbnail (first frame)
            thumbnail_path = output_dir / f"{request.task_id}_thumb.png"
            if hasattr(frames[0], "save"):
                frames[0].save(str(thumbnail_path))

            duration = len(frames) / request.fps

            return GenerationResult(
                success=True,
                output_path=str(output_path),
                thumbnail_path=str(thumbnail_path),
                num_frames=len(frames),
                fps=request.fps,
                duration_seconds=round(duration, 2),
                seed_used=seed,
            )

        except RuntimeError as e:
            if "cancelled" in str(e).lower():
                return GenerationResult(
                    success=False,
                    error_message="Generation cancelled by user",
                    seed_used=seed,
                )
            raise
        except Exception as e:
            return GenerationResult(
                success=False,
                error_message=str(e),
                seed_used=seed,
            )
