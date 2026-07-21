"""
Seedance Personal AI Studio — Characters API Routes

REST endpoints for character library management.
"""

import uuid
import shutil
from datetime import datetime
from pathlib import Path
from fastapi import APIRouter, HTTPException, UploadFile, File, Form
from pydantic import BaseModel
from typing import Optional

from app.db.database import db
from app.config import config

router = APIRouter(prefix="/api/characters", tags=["Characters"])


class CharacterCreate(BaseModel):
    name: str
    description: str = ""
    prompt_template: str = ""
    style: str = ""
    voice: str = ""


class CharacterUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    prompt_template: Optional[str] = None
    style: Optional[str] = None
    voice: Optional[str] = None


@router.get("/")
async def list_characters():
    """List all characters."""
    characters = await db.fetch_all(
        "SELECT * FROM characters ORDER BY updated_at DESC"
    )
    # Attach images for each character
    for char in characters:
        images = await db.fetch_all(
            "SELECT * FROM character_images WHERE character_id = ? ORDER BY sort_order",
            (char["id"],),
        )
        char["images"] = images
    return {"characters": characters}


@router.post("/")
async def create_character(data: CharacterCreate):
    """Create a new character."""
    char_id = str(uuid.uuid4())
    now = datetime.utcnow().isoformat()
    await db.execute(
        """INSERT INTO characters (id, name, description, prompt_template, style, voice, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
        (char_id, data.name, data.description, data.prompt_template, data.style, data.voice, now, now),
    )
    # Create character directory for reference images
    char_dir = config.characters_dir / char_id
    char_dir.mkdir(parents=True, exist_ok=True)

    char = await db.fetch_one("SELECT * FROM characters WHERE id = ?", (char_id,))
    return {"character": char}


@router.get("/{character_id}")
async def get_character(character_id: str):
    """Get a character with its reference images."""
    char = await db.fetch_one("SELECT * FROM characters WHERE id = ?", (character_id,))
    if not char:
        raise HTTPException(status_code=404, detail="Character not found")
    images = await db.fetch_all(
        "SELECT * FROM character_images WHERE character_id = ? ORDER BY sort_order",
        (character_id,),
    )
    char["images"] = images
    return {"character": char}


@router.put("/{character_id}")
async def update_character(character_id: str, data: CharacterUpdate):
    """Update a character."""
    char = await db.fetch_one("SELECT * FROM characters WHERE id = ?", (character_id,))
    if not char:
        raise HTTPException(status_code=404, detail="Character not found")

    updates, params = [], []
    for field in ["name", "description", "prompt_template", "style", "voice"]:
        val = getattr(data, field, None)
        if val is not None:
            updates.append(f"{field} = ?")
            params.append(val)

    if updates:
        updates.append("updated_at = ?")
        params.append(datetime.utcnow().isoformat())
        params.append(character_id)
        await db.execute(
            f"UPDATE characters SET {', '.join(updates)} WHERE id = ?", tuple(params)
        )
    return await db.fetch_one("SELECT * FROM characters WHERE id = ?", (character_id,))


@router.delete("/{character_id}")
async def delete_character(character_id: str):
    """Delete a character and its reference images."""
    char_dir = config.characters_dir / character_id
    if char_dir.exists():
        shutil.rmtree(str(char_dir))
    await db.execute("DELETE FROM characters WHERE id = ?", (character_id,))
    return {"status": "deleted"}


@router.post("/{character_id}/images")
async def upload_character_image(
    character_id: str,
    file: UploadFile = File(...),
    image_type: str = Form("reference"),
    label: str = Form(""),
):
    """Upload a reference image for a character."""
    char = await db.fetch_one("SELECT * FROM characters WHERE id = ?", (character_id,))
    if not char:
        raise HTTPException(status_code=404, detail="Character not found")

    # Save the image file
    char_dir = config.characters_dir / character_id
    char_dir.mkdir(parents=True, exist_ok=True)

    img_id = str(uuid.uuid4())
    ext = Path(file.filename or "image.png").suffix
    img_path = char_dir / f"{img_id}{ext}"

    with open(str(img_path), "wb") as f:
        content = await file.read()
        f.write(content)

    # Count existing images for sort order
    count_result = await db.fetch_one(
        "SELECT COUNT(*) as cnt FROM character_images WHERE character_id = ?",
        (character_id,),
    )
    sort_order = count_result["cnt"] if count_result else 0

    await db.execute(
        """INSERT INTO character_images (id, character_id, image_path, image_type, label, sort_order)
           VALUES (?, ?, ?, ?, ?, ?)""",
        (img_id, character_id, str(img_path), image_type, label, sort_order),
    )

    return {"image_id": img_id, "path": str(img_path)}
