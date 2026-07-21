"""
Seedance Personal AI Studio — GPU Monitor

Real-time GPU monitoring for VRAM usage, utilization, and temperature.
Uses pynvml for NVIDIA GPUs with graceful fallback.
"""

import asyncio
from dataclasses import dataclass
from typing import Optional


@dataclass
class GPUStatus:
    """Snapshot of GPU status."""
    available: bool = False
    name: str = "No GPU"
    vram_total_mb: int = 0
    vram_used_mb: int = 0
    vram_free_mb: int = 0
    utilization_percent: int = 0
    temperature_celsius: int = 0
    driver_version: str = ""
    cuda_version: str = ""

    @property
    def vram_usage_percent(self) -> float:
        if self.vram_total_mb == 0:
            return 0.0
        return round((self.vram_used_mb / self.vram_total_mb) * 100, 1)

    def to_dict(self) -> dict:
        return {
            "available": self.available,
            "name": self.name,
            "vram_total_mb": self.vram_total_mb,
            "vram_used_mb": self.vram_used_mb,
            "vram_free_mb": self.vram_free_mb,
            "vram_usage_percent": self.vram_usage_percent,
            "utilization_percent": self.utilization_percent,
            "temperature_celsius": self.temperature_celsius,
            "driver_version": self.driver_version,
            "cuda_version": self.cuda_version,
        }


class GPUMonitor:
    """Monitors NVIDIA GPU status using pynvml."""

    def __init__(self, device_index: int = 0):
        self.device_index = device_index
        self._initialized = False
        self._handle = None

    def initialize(self) -> bool:
        """Initialize NVML library. Returns True if GPU is available."""
        try:
            import pynvml
            pynvml.nvmlInit()
            self._handle = pynvml.nvmlDeviceGetHandleByIndex(self.device_index)
            self._initialized = True
            return True
        except Exception as e:
            print(f"[GPU Monitor] NVML initialization failed: {e}")
            self._initialized = False
            return False

    def shutdown(self) -> None:
        """Shutdown NVML library."""
        if self._initialized:
            try:
                import pynvml
                pynvml.nvmlShutdown()
            except Exception:
                pass
            self._initialized = False

    def get_status(self) -> GPUStatus:
        """Get current GPU status snapshot."""
        if not self._initialized or self._handle is None:
            return GPUStatus(available=False)

        try:
            import pynvml

            name = pynvml.nvmlDeviceGetName(self._handle)
            if isinstance(name, bytes):
                name = name.decode("utf-8")

            memory = pynvml.nvmlDeviceGetMemoryInfo(self._handle)
            utilization = pynvml.nvmlDeviceGetUtilizationRates(self._handle)

            try:
                temperature = pynvml.nvmlDeviceGetTemperature(
                    self._handle, pynvml.NVML_TEMPERATURE_GPU
                )
            except Exception:
                temperature = 0

            try:
                driver_version = pynvml.nvmlSystemGetDriverVersion()
                if isinstance(driver_version, bytes):
                    driver_version = driver_version.decode("utf-8")
            except Exception:
                driver_version = ""

            cuda_version = ""
            try:
                cuda_ver = pynvml.nvmlSystemGetCudaDriverVersion_v2()
                major = cuda_ver // 1000
                minor = (cuda_ver % 1000) // 10
                cuda_version = f"{major}.{minor}"
            except Exception:
                pass

            return GPUStatus(
                available=True,
                name=name,
                vram_total_mb=memory.total // (1024 * 1024),
                vram_used_mb=memory.used // (1024 * 1024),
                vram_free_mb=memory.free // (1024 * 1024),
                utilization_percent=utilization.gpu,
                temperature_celsius=temperature,
                driver_version=driver_version,
                cuda_version=cuda_version,
            )
        except Exception as e:
            print(f"[GPU Monitor] Error reading GPU status: {e}")
            return GPUStatus(available=False)

    async def get_status_async(self) -> GPUStatus:
        """Async wrapper for get_status."""
        loop = asyncio.get_event_loop()
        return await loop.run_in_executor(None, self.get_status)


# Global GPU monitor singleton
gpu_monitor = GPUMonitor()
