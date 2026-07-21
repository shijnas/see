"""
Seedance Personal AI Studio — Wan 2.1 Model Adapter

Adapter for Wan 2.1 (1.3B) video generation model from Alibaba
via HuggingFace diffusers.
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


class Wan21Model(BaseVideoModel):
    """Wan 2.1 1.3B text-to-video model adapter."""

    def __init__(self):
        self._pipe = None
        self._device = "cuda"
        self._loaded = False

    def get_info(self) -> ModelInfo:
        return ModelInfo(
            id="wan21-1.3b",
            name="Wan 2.1 (1.3B)",
            description="Ultra-lightweight video generation from Alibaba. Fast inference with good quality. Great for quick iterations.",
            version="2.1",
            capabilities=[ModelCapability.TEXT_TO_VIDEO],
            default_width=832,
            default_height=480,
            default_num_frames=81,
            default_fps=16,
            max_width=1280,
            max_height=720,
            max_frames=121,
            min_vram_gb=6.0,
            recommended_vram_gb=10.0,
            supports_cfg=True,
            default_cfg=6.0,
            supports_motion_strength=False,
            huggingface_id="Wan-AI/Wan2.1-T2V-1.3B-Diffusers",
            file_size_gb=3.0,
        )

    def is_loaded(self) -> bool:
        return self._loaded

    async def load(self, device: str = "cuda") -> None:
        if self._loaded:
            return
        self._device = device
        loop = asyncio.get_event_loop()
        await loop.run_in_executor(None, self._load_sync)

    def _load_sync(self) -> None:
        import torch
        from diffusers import WanPipeline

        print("[Wan2.1] Loading model...")
        self._pipe = WanPipeline.from_pretrained(
            "Wan-AI/Wan2.1-T2V-1.3B-Diffusers",
            torch_dtype=torch.bfloat16,
            cache_dir=str(config.cache_dir),
        )

        if config.enable_cpu_offload:
            self._pipe.enable_model_cpu_offload()
        else:
            self._pipe = self._pipe.to(self._device)

        if config.enable_vae_tiling and hasattr(self._pipe, "vae"):
            self._pipe.vae.enable_tiling()

        self._loaded = True
        print("[Wan2.1] Model loaded successfully")

    async def unload(self) -> None:
        if self._pipe:
            del self._pipe
            self._pipe = None
        self._loaded = False
        try:
            import torch
            if torch.cuda.is_available():
                torch.cuda.empty_cache()
        except ImportError:
            pass
        gc.collect()
        print("[Wan2.1] Model unloaded")

    async def generate(
        self,
        request: GenerationRequest,
        progress_callback: Optional[Callable[[int, int], None]] = None,
        cancel_check: Optional[Callable[[], bool]] = None,
    ) -> GenerationResult:
        if not self._loaded or not self._pipe:
            raise RuntimeError("Model not loaded. Call load() first.")

        loop = asyncio.get_event_loop()
        return await loop.run_in_executor(
            None,
            lambda: self._generate_sync(request, progress_callback, cancel_check),
        )

    def _generate_sync(
        self,
        request: GenerationRequest,
        progress_callback: Optional[Callable[[int, int], None]],
        cancel_check: Optional[Callable[[], bool]],
    ) -> GenerationResult:
        import torch
        from diffusers.utils import export_to_video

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
            output_dir = Path(request.output_dir or config.outputs_dir)
            output_dir.mkdir(parents=True, exist_ok=True)
            output_path = output_dir / f"{request.task_id}.mp4"

            export_to_video(frames, str(output_path), fps=request.fps)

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
                return GenerationResult(success=False, error_message="Cancelled", seed_used=seed)
            raise
        except Exception as e:
            return GenerationResult(success=False, error_message=str(e), seed_used=seed)
