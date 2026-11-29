from typing import TypeVar

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models import Workspace

ModelT = TypeVar("ModelT")


def get_or_404(db: Session, model: type[ModelT], obj_id: int, label: str) -> ModelT:
    """Fetch a primary-key record or raise HTTP 404."""
    obj = db.get(model, obj_id)
    if obj is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"{label} {obj_id} not found",
        )
    return obj


def ensure_workspace_exists(db: Session, workspace_id: int) -> Workspace:
    """Ensure the referenced workspace exists before creating child rows."""
    return get_or_404(db, Workspace, workspace_id, "Workspace")
