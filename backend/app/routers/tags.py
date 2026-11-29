from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Node, Tag
from app.schemas import TagCreate, TagOut
from app.services.common import get_or_404
from app.services.search_sync import sync_node_search

router = APIRouter(prefix="/tags", tags=["Tags"])


@router.get("", response_model=list[TagOut])
def list_tags(
    node_id: int | None = Query(default=None),
    workspace_id: int | None = Query(default=None),
    db: Session = Depends(get_db),
):
    stmt = db.query(Tag)
    if node_id is not None:
        stmt = stmt.filter(Tag.node_id == node_id)
    if workspace_id is not None:
        stmt = stmt.join(Node, Tag.node_id == Node.id).filter(
            Node.workspace_id == workspace_id
        )
    return stmt.order_by(Tag.node_id, Tag.tag).all()


@router.post("", response_model=TagOut, status_code=status.HTTP_201_CREATED)
def create_tag(payload: TagCreate, db: Session = Depends(get_db)):
    get_or_404(db, Node, payload.node_id, "Node")
    clean_tag = payload.tag.strip()
    if not clean_tag:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Tag cannot be blank",
        )
    existing = db.get(Tag, (payload.node_id, clean_tag))
    if existing is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Tag '{clean_tag}' already exists on node {payload.node_id}",
        )

    tag_obj = Tag(node_id=payload.node_id, tag=clean_tag)
    db.add(tag_obj)
    db.flush()
    sync_node_search(db, payload.node_id)
    db.commit()
    db.refresh(tag_obj)
    return tag_obj


@router.delete("/{node_id}/{tag}", status_code=status.HTTP_204_NO_CONTENT)
def delete_tag(node_id: int, tag: str, db: Session = Depends(get_db)):
    tag_obj = db.get(Tag, (node_id, tag))
    if tag_obj is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Tag '{tag}' on node {node_id} not found",
        )
    db.delete(tag_obj)
    db.flush()
    sync_node_search(db, node_id)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
