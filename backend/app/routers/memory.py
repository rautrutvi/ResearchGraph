from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Memory, Node
from app.schemas import MemoryCreate, MemoryOut, MemoryUpdate
from app.services.common import ensure_workspace_exists, get_or_404

router = APIRouter(prefix="/memory", tags=["Memory"])


def _validate_experiment_node(
    db: Session, experiment_node_id: int | None, workspace_id: int
) -> None:
    if experiment_node_id is None:
        return
    node = get_or_404(db, Node, experiment_node_id, "Experiment node")
    if node.workspace_id != workspace_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Node {experiment_node_id} does not belong to workspace {workspace_id}",
        )


@router.get("", response_model=list[MemoryOut])
def list_memory(
    workspace_id: int | None = Query(default=None),
    outcome: str | None = Query(default=None),
    experiment_node_id: int | None = Query(default=None),
    db: Session = Depends(get_db),
):
    stmt = db.query(Memory)
    if workspace_id is not None:
        stmt = stmt.filter(Memory.workspace_id == workspace_id)
    if outcome is not None:
        stmt = stmt.filter(Memory.outcome == outcome)
    if experiment_node_id is not None:
        stmt = stmt.filter(Memory.experiment_node_id == experiment_node_id)
    return stmt.order_by(Memory.id.desc()).all()


@router.post("", response_model=MemoryOut, status_code=status.HTTP_201_CREATED)
def create_memory(payload: MemoryCreate, db: Session = Depends(get_db)):
    ensure_workspace_exists(db, payload.workspace_id)
    _validate_experiment_node(db, payload.experiment_node_id, payload.workspace_id)

    entry = Memory(
        workspace_id=payload.workspace_id,
        experiment_node_id=payload.experiment_node_id,
        outcome=payload.outcome,
        summary=payload.summary,
        agent_name=payload.agent_name,
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry


@router.get("/{memory_id}", response_model=MemoryOut)
def get_memory(memory_id: int, db: Session = Depends(get_db)):
    return get_or_404(db, Memory, memory_id, "Memory")


@router.patch("/{memory_id}", response_model=MemoryOut)
def update_memory(
    memory_id: int, payload: MemoryUpdate, db: Session = Depends(get_db)
):
    entry = get_or_404(db, Memory, memory_id, "Memory")
    updates = payload.model_dump(exclude_unset=True)
    if "experiment_node_id" in updates:
        _validate_experiment_node(
            db, updates["experiment_node_id"], entry.workspace_id
        )
    for field, value in updates.items():
        setattr(entry, field, value)
    db.commit()
    db.refresh(entry)
    return entry


@router.delete("/{memory_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_memory(memory_id: int, db: Session = Depends(get_db)):
    entry = get_or_404(db, Memory, memory_id, "Memory")
    db.delete(entry)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
