from fastapi import APIRouter, Depends, Query, Response, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Node, Note
from app.schemas import NoteCreate, NoteOut, NoteUpdate
from app.services.common import get_or_404
from app.services.search_sync import sync_node_search

router = APIRouter(prefix="/notes", tags=["Notes"])


@router.get("", response_model=list[NoteOut])
def list_notes(
    node_id: int | None = Query(default=None),
    kind: str | None = Query(default=None),
    db: Session = Depends(get_db),
):
    stmt = db.query(Note)
    if node_id is not None:
        stmt = stmt.filter(Note.node_id == node_id)
    if kind is not None:
        stmt = stmt.filter(Note.kind == kind)
    return stmt.order_by(Note.id).all()


@router.post("", response_model=NoteOut, status_code=status.HTTP_201_CREATED)
def create_note(payload: NoteCreate, db: Session = Depends(get_db)):
    get_or_404(db, Node, payload.node_id, "Node")
    note = Note(node_id=payload.node_id, kind=payload.kind, text=payload.text)
    db.add(note)
    db.flush()
    sync_node_search(db, payload.node_id)
    db.commit()
    db.refresh(note)
    return note


@router.get("/{note_id}", response_model=NoteOut)
def get_note(note_id: int, db: Session = Depends(get_db)):
    return get_or_404(db, Note, note_id, "Node")


@router.patch("/{note_id}", response_model=NoteOut)
def update_note(note_id: int, payload: NoteUpdate, db: Session = Depends(get_db)):
    note = get_or_404(db, Note, note_id, "Node")
    updates = payload.model_dump(exclude_unset=True)
    for field, value in updates.items():
        setattr(note, field, value)
    db.flush()
    sync_node_search(db, note.node_id)
    db.commit()
    db.refresh(note)
    return note


@router.delete("/{note_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_note(note_id: int, db: Session = Depends(get_db)):
    note = get_or_404(db, Note, note_id, "Note")
    node_id = note.node_id
    db.delete(note)
    db.flush()
    sync_node_search(db, node_id)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
