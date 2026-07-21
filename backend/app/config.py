"""
Seedance Personal AI Studio — Application Configuration

Centralized configuration for all backend settings including paths,
server config, GPU settings, and model defaults.
"""

import os
from pathlib import Path
from pydantic_settings import BaseSettings
from pydantic import Field


class AppConfig(BaseSettings):
    """Application-wide configuration with environment variable support."""

    # ── Server ──────────────────────────────────────────────────────────
    host: str = "127.0.0.1"
    port: int = 8420
    debug: bool = False

    # ── Paths ───────────────────────────────────────────────────────────
    base_dir: Path = Field(default_factory=lambda: Path(__file__).parent.parent)
    data_dir: Path = Field(default_factory=lambda: Path(__file__).parent.parent / "data")

    @property
    def db_path(self) -> Path:
        return self.data_dir / "db" / "seedance.db"

    @property
    def projects_dir(self) -> Path:
        return self.data_dir / "projects"

    @property
    def outputs_dir(self) -> Path:
        return self.data_dir / "outputs"

    @property
    def cache_dir(self) -> Path:
        return self.data_dir / "cache"

    @property
    def characters_dir(self) -> Path:
        return self.data_dir / "characters"

    @property
    def temp_dir(self) -> Path:
        return self.data_dir / "temp"

    @property
    def models_dir(self) -> Path:
        return self.data_dir / "models"

    @property
    def lora_dir(self) -> Path:
        return self.data_dir / "lora"

    @property
    def frames_dir(self) -> Path:
        return self.data_dir / "frames"

    # ── GPU / Performance ───────────────────────────────────────────────
    gpu_device: int = 0
    max_threads: int = Field(default_factory=lambda: os.cpu_count() or 4)
    max_memory_gb: float = 0  # 0 = auto-detect
    enable_cpu_offload: bool = True
    enable_vae_tiling: bool = True
    enable_vae_slicing: bool = True

    # ── Generation Defaults ─────────────────────────────────────────────
    default_model: str = "cogvideox-2b"
    default_width: int = 832
    default_height: int = 480
    default_num_frames: int = 49
    default_fps: int = 16
    default_cfg_scale: float = 7.0
    default_num_inference_steps: int = 30
    default_motion_strength: float = 0.7

    # ── FFmpeg ──────────────────────────────────────────────────────────
    ffmpeg_path: str = "ffmpeg"
    ffprobe_path: str = "ffprobe"

    def ensure_directories(self) -> None:
        """Create all required data directories if they don't exist."""
        dirs = [
            self.data_dir,
            self.db_path.parent,
            self.projects_dir,
            self.outputs_dir,
            self.cache_dir,
            self.characters_dir,
            self.temp_dir,
            self.models_dir,
            self.lora_dir,
            self.frames_dir,
        ]
        for d in dirs:
            d.mkdir(parents=True, exist_ok=True)

    class Config:
        env_prefix = "SEEDANCE_"
        env_file = ".env"
        env_file_encoding = "utf-8"


# Global config singleton
config = AppConfig()
