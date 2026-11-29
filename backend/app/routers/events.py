from fastapi import APIRouter, Depends, Query, Response, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Event
from app.schemas import EventCreate, EventOut, serialize_json_field
from app.services.common import ensure_workspace_exists, get_or_404

router = APIRouter(prefix="/events", tags=["Events"])


@router.get("", response_model=list[EventOut])
def list_events(
    workspace_id: int | None = Query(default=None),
    after_id: int | None = Query(default=None, ge=0),
    kind: str | None = Query(default=None),
    limit: int = Query(default=100, ge=1, le=500),
    db: Session = Depends(get_db),
):
    stmt = db.query(Event)
    if workspace_id is not None:
        stmt = stmt.filter(Event.workspace_id == workspace_id)
    if after_id is not None:
        stmt = stmt.filter(Event.id > after_id)
    if kind is not None:
        stmt = stmt.filter(Event.kind == kind)
    return stmt.order_by(Event.id.asc()).limit(limit).all()


@router.post("", response_model=EventOut, status_code=status.HTTP_201_CREATED)
def create_event(payload: EventCreate, db: Session = Depends(get_db)):
    ensure_workspace_exists(db, payload.workspace_id)
    event = Event(
        workspace_id=payload.workspace_id,
        kind=payload.kind,
        payload=serialize_json_field(payload.payload),
    )
    db.add(event)
    db.commit()
    db.refresh(event)
    return event


@router.delete("/{event_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_event(event_id: int, db: Session = Depends(get_db)):
    event = get_or_404(db, Event, event_id, "Event")
    db.delete(event)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
