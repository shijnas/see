"""
Seedance Personal AI Studio — LTX Video Model Adapter

Adapter for LTX Video from Lightricks via HuggingFace diffusers.
Known for fast inference speed.
"""

import asyncio, gc, random
from pathlib import Path
from typing import Callable, Optional
from app.models.base import *
from app.config import config


class LTXVideoModel(BaseVideoModel):

    def __init__(self):
        self._pipe = None
        self._device = "cuda"
        self._loaded = False

    def get_info(self) -> ModelInfo:
        return ModelInfo(
            id="ltx-video",
            name="LTX Video",
            description="Fast video generation from Lightricks. Near real-time inference with decent quality.",
            version="1.0",
            capabilities=[ModelCapability.TEXT_TO_VIDEO, ModelCapability.IMAGE_TO_VIDEO],
            default_width=768, default_height=512, default_num_frames=41,
            default_fps=24, max_width=1280, max_height=720, max_frames=97,
            min_vram_gb=6.0, recommended_vram_gb=10.0,
            supports_cfg=True, default_cfg=7.5,
            huggingface_id="Lightricks/LTX-Video", file_size_gb=4.0,
        )

    def is_loaded(self) -> bool:
        return self._loaded

    async def load(self, device: str = "cuda") -> None:
        if self._loaded: return
        self._device = device
        await asyncio.get_event_loop().run_in_executor(None, self._load_sync)

    def _load_sync(self):
        import torch
        from diffusers import LTXPipeline
        print("[LTX] Loading model...")
        self._pipe = LTXPipeline.from_pretrained(
            "Lightricks/LTX-Video", torch_dtype=torch.bfloat16, cache_dir=str(config.cache_dir))
        if config.enable_cpu_offload: self._pipe.enable_model_cpu_offload()
        else: self._pipe = self._pipe.to(self._device)
        if config.enable_vae_tiling and hasattr(self._pipe, "vae"): self._pipe.vae.enable_tiling()
        self._loaded = True
        print("[LTX] Model loaded")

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
        return await asyncio.get_event_loop().run_in_executor(
            None, lambda: self._gen(request, progress_callback, cancel_check))

    def _gen(self, req, progress_cb, cancel_ck) -> GenerationResult:
        import torch
        from diffusers.utils import export_to_video
        seed = req.seed if req.seed is not None else random.randint(0, 2**32-1)
        gen = torch.Generator(device="cpu").manual_seed(seed)
        steps = req.num_inference_steps

        def cb(pipe, si, ts, kw):
            if cancel_ck and cancel_ck(): raise RuntimeError("Cancelled")
            if progress_cb: progress_cb(si+1, steps)
            return kw

        try:
            out = self._pipe(prompt=req.prompt, negative_prompt=req.negative_prompt or None,
                             num_frames=req.num_frames, height=req.height, width=req.width,
                             guidance_scale=req.cfg_scale, num_inference_steps=steps,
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
