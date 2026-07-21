"""
Seedance Personal AI Studio — Projects API Routes

REST endpoints for project CRUD operations.
"""

import uuid
import json
from datetime import datetime
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional

from app.db.database import db

router = APIRouter(prefix="/api/projects", tags=["Projects"])


class ProjectCreate(BaseModel):
    name: str
    description: str = ""


class ProjectUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    settings_json: Optional[str] = None


@router.get("/")
async def list_projects():
    """List all projects ordered by last updated."""
    projects = await db.fetch_all(
        "SELECT * FROM projects ORDER BY updated_at DESC"
    )
    return {"projects": projects}


@router.post("/")
async def create_project(data: ProjectCreate):
    """Create a new project."""
    project_id = str(uuid.uuid4())
    now = datetime.utcnow().isoformat()
    await db.execute(
        "INSERT INTO projects (id, name, description, created_at, updated_at) VALUES (?, ?, ?, ?, ?)",
        (project_id, data.name, data.description, now, now),
    )
    project = await db.fetch_one("SELECT * FROM projects WHERE id = ?", (project_id,))
    return {"project": project}


@router.get("/{project_id}")
async def get_project(project_id: str):
    """Get a project by ID."""
    project = await db.fetch_one("SELECT * FROM projects WHERE id = ?", (project_id,))
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    # Get project generations
    generations = await db.fetch_all(
        "SELECT * FROM generations WHERE project_id = ? ORDER BY created_at DESC",
        (project_id,),
    )
    return {"project": project, "generations": generations}


@router.put("/{project_id}")
async def update_project(project_id: str, data: ProjectUpdate):
    """Update a project."""
    project = await db.fetch_one("SELECT * FROM projects WHERE id = ?", (project_id,))
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    updates = []
    params = []
    if data.name is not None:
        updates.append("name = ?")
        params.append(data.name)
    if data.description is not None:
        updates.append("description = ?")
        params.append(data.description)
    if data.settings_json is not None:
        updates.append("settings_json = ?")
        params.append(data.settings_json)

    if updates:
        updates.append("updated_at = ?")
        params.append(datetime.utcnow().isoformat())
        params.append(project_id)
        await db.execute(
            f"UPDATE projects SET {', '.join(updates)} WHERE id = ?",
            tuple(params),
        )

    return await db.fetch_one("SELECT * FROM projects WHERE id = ?", (project_id,))


@router.delete("/{project_id}")
async def delete_project(project_id: str):
    """Delete a project and its associated data."""
    await db.execute("DELETE FROM projects WHERE id = ?", (project_id,))
    return {"status": "deleted", "project_id": project_id}
