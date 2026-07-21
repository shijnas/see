"""
Seedance Personal AI Studio — Settings API Routes

Key-value settings storage and GPU status endpoint.
"""

from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional

from app.db.database import db
from app.core.gpu_monitor import gpu_monitor
from app.config import config

router = APIRouter(prefix="/api/settings", tags=["Settings"])


class SettingUpdate(BaseModel):
    key: str
    value: str


@router.get("/")
async def get_all_settings():
    """Get all settings."""
    settings = await db.fetch_all("SELECT key, value FROM settings")
    return {s["key"]: s["value"] for s in settings}


@router.get("/{key}")
async def get_setting(key: str, default: Optional[str] = None):
    """Get a single setting by key."""
    result = await db.fetch_one("SELECT value FROM settings WHERE key = ?", (key,))
    if result:
        return {"key": key, "value": result["value"]}
    return {"key": key, "value": default}


@router.put("/")
async def set_setting(data: SettingUpdate):
    """Set a setting value."""
    await db.execute(
        """INSERT INTO settings (key, value, updated_at)
           VALUES (?, ?, datetime('now'))
           ON CONFLICT(key) DO UPDATE SET value = ?, updated_at = datetime('now')""",
        (data.key, data.value, data.value),
    )
    return {"key": data.key, "value": data.value}


@router.delete("/{key}")
async def delete_setting(key: str):
    """Delete a setting."""
    await db.execute("DELETE FROM settings WHERE key = ?", (key,))
    return {"status": "deleted", "key": key}


@router.get("/system/gpu")
async def get_gpu_status():
    """Get current GPU status."""
    status = await gpu_monitor.get_status_async()
    return status.to_dict()


@router.get("/system/info")
async def get_system_info():
    """Get system information."""
    import psutil

    memory = psutil.virtual_memory()
    disk = psutil.disk_usage(str(config.data_dir))

    return {
        "cpu_count": psutil.cpu_count(),
        "cpu_percent": psutil.cpu_percent(interval=0.1),
        "ram_total_gb": round(memory.total / (1024**3), 1),
        "ram_used_gb": round(memory.used / (1024**3), 1),
        "ram_percent": memory.percent,
        "disk_total_gb": round(disk.total / (1024**3), 1),
        "disk_used_gb": round(disk.used / (1024**3), 1),
        "disk_free_gb": round(disk.free / (1024**3), 1),
        "data_dir": str(config.data_dir),
        "outputs_dir": str(config.outputs_dir),
    }
