"""
Seedance Personal AI Studio — Stable Video Diffusion Adapter

Image-to-video generation using Stability AI's SVD model.
"""

import asyncio, gc, random
from pathlib import Path
from typing import Callable, Optional
from PIL import Image
from app.models.base import *
from app.config import config


class SVDModel(BaseVideoModel):

    def __init__(self):
        self._pipe = None
        self._device = "cuda"
        self._loaded = False

    def get_info(self) -> ModelInfo:
        return ModelInfo(
            id="svd-xt",
            name="Stable Video Diffusion XT",
            description="Image-to-video model from Stability AI. Generates motion from a reference image.",
            version="1.1",
            capabilities=[ModelCapability.IMAGE_TO_VIDEO],
            default_width=1024, default_height=576, default_num_frames=25,
            default_fps=7, max_width=1024, max_height=576, max_frames=25,
            min_vram_gb=8.0, recommended_vram_gb=16.0,
            supports_cfg=False, default_cfg=1.0,
            supports_motion_strength=True,
            huggingface_id="stabilityai/stable-video-diffusion-img2vid-xt",
            file_size_gb=9.0,
        )

    def is_loaded(self) -> bool:
        return self._loaded

    async def load(self, device: str = "cuda") -> None:
        if self._loaded: return
        self._device = device
        await asyncio.get_event_loop().run_in_executor(None, self._load_sync)

    def _load_sync(self):
        import torch
        from diffusers import StableVideoDiffusionPipeline
        print("[SVD] Loading model...")
        self._pipe = StableVideoDiffusionPipeline.from_pretrained(
            "stabilityai/stable-video-diffusion-img2vid-xt",
            torch_dtype=torch.float16, cache_dir=str(config.cache_dir))
        if config.enable_cpu_offload: self._pipe.enable_model_cpu_offload()
        else: self._pipe = self._pipe.to(self._device)
        self._loaded = True
        print("[SVD] Model loaded")

    async def unload(self):
        if self._pipe: del self._pipe; self._pipe = None
        self._loaded = False
        try:
            import torch
            if torch.cuda.is_available(): torch.cuda.empty_cache()
        except ImportError: pass
        gc.collect()

    async def generate(self, request: GenerationRequest,
                       progress_callback: Optional[Callable] = None,
                       cancel_check: Optional[Callable] = None) -> GenerationResult:
        if not self._loaded: raise RuntimeError("Model not loaded")
        if not request.reference_image_path:
            return GenerationResult(success=False, error_message="SVD requires a reference image")
        return await asyncio.get_event_loop().run_in_executor(
            None, lambda: self._gen(request, progress_callback, cancel_check))

    def _gen(self, req, progress_cb, cancel_ck) -> GenerationResult:
        import torch
        from diffusers.utils import export_to_video

        image = Image.open(req.reference_image_path).convert("RGB")
        image = image.resize((req.width, req.height))
        seed = req.seed if req.seed is not None else random.randint(0, 2**32-1)
        gen = torch.Generator(device="cpu").manual_seed(seed)
        steps = req.num_inference_steps

        def cb(pipe, si, ts, kw):
            if cancel_ck and cancel_ck(): raise RuntimeError("Cancelled")
            if progress_cb: progress_cb(si+1, steps)
            return kw

        try:
            out = self._pipe(
                image=image, num_frames=req.num_frames,
                decode_chunk_size=2, num_inference_steps=steps,
                motion_bucket_id=int(req.motion_strength * 255),
                generator=gen, callback_on_step_end=cb)
            frames = out.frames[0]
            od = Path(req.output_dir or config.outputs_dir); od.mkdir(parents=True, exist_ok=True)
            op = od / f"{req.task_id}.mp4"
            export_to_video(frames, str(op), fps=req.fps)
            tp = od / f"{req.task_id}_thumb.png"
            if hasattr(frames[0], "save"): frames[0].save(str(tp))
            return GenerationResult(success=True, output_path=str(op), thumbnail_path=str(tp),
                                    num_frames=len(frames), fps=req.fps,
                                    duration_seconds=round(len(frames)/req.fps, 2), seed_used=seed)
        except RuntimeError as e:
            if "cancel" in str(e).lower():
                return GenerationResult(success=False, error_message="Cancelled", seed_used=seed)
            raise
        except Exception as e:
            return GenerationResult(success=False, error_message=str(e), seed_used=seed)
