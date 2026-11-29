from fastapi import APIRouter, Depends, Query, Response, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import ResearchGroup
from app.schemas import GroupCreate, GroupOut, GroupUpdate
from app.services.common import ensure_workspace_exists, get_or_404

router = APIRouter(prefix="/groups", tags=["Research Groups"])


@router.get("", response_model=list[GroupOut])
def list_groups(
    workspace_id: int | None = Query(default=None),
    db: Session = Depends(get_db),
):
    stmt = db.query(ResearchGroup)
    if workspace_id is not None:
        stmt = stmt.filter(ResearchGroup.workspace_id == workspace_id)
    return stmt.order_by(ResearchGroup.id).all()


@router.post("", response_model=GroupOut, status_code=status.HTTP_201_CREATED)
def create_group(payload: GroupCreate, db: Session = Depends(get_db)):
    ensure_workspace_exists(db, payload.workspace_id)
    group = ResearchGroup(
        workspace_id=payload.workspace_id,
        name=payload.name,
        color=payload.color,
    )
    db.add(group)
    db.commit()
    db.refresh(group)
    return group


@router.get("/{group_id}", response_model=GroupOut)
def get_group(group_id: int, db: Session = Depends(get_db)):
    return get_or_404(db, ResearchGroup, group_id, "Group")


@router.patch("/{group_id}", response_model=GroupOut)
def update_group(
    group_id: int, payload: GroupUpdate, db: Session = Depends(get_db)
):
    group = get_or_404(db, ResearchGroup, group_id, "Group")
    updates = payload.model_dump(exclude_unset=True)
    for field, value in updates.items():
        setattr(group, field, value)
    db.commit()
    db.refresh(group)
    return group


@router.delete("/{group_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_group(group_id: int, db: Session = Depends(get_db)):
    group = get_or_404(db, ResearchGroup, group_id, "Group")
    db.delete(group)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
