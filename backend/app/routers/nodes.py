from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session, selectinload

from app.database import get_db
from app.models import Node, ResearchGroup, Tag
from app.schemas import (
    NodeCreate,
    NodeOut,
    NodePositionsBatchUpdate,
    NodeSearchOut,
    NodeUpdate,
    serialize_json_field,
)
from app.services.common import ensure_workspace_exists, get_or_404
from app.services.search_sync import search_nodes, sync_node_search

router = APIRouter(prefix="/nodes", tags=["Nodes"])


def _validate_group_for_workspace(
    db: Session, group_id: int | None, workspace_id: int
) -> None:
    if group_id is None:
        return
    group = get_or_404(db, ResearchGroup, group_id, "Group")
    if group.workspace_id != workspace_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Group {group_id} does not belong to workspace {workspace_id}",
        )


def _load_node_or_404(db: Session, node_id: int) -> Node:
    node = (
        db.query(Node)
        .options(selectinload(Node.tags), selectinload(Node.notes))
        .filter(Node.id == node_id)
        .first()
    )
    if node is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Node {node_id} not found",
        )
    return node


@router.get("", response_model=list[NodeOut])
def list_nodes(
    workspace_id: int | None = Query(default=None),
    type: str | None = Query(default=None),
    group_id: int | None = Query(default=None),
    db: Session = Depends(get_db),
):
    stmt = db.query(Node).options(selectinload(Node.tags), selectinload(Node.notes))
    if workspace_id is not None:
        stmt = stmt.filter(Node.workspace_id == workspace_id)
    if type is not None:
        stmt = stmt.filter(Node.type == type)
    if group_id is not None:
        stmt = stmt.filter(Node.group_id == group_id)
    return stmt.order_by(Node.id).all()


@router.get("/search", response_model=list[NodeSearchOut])
def search_nodes_endpoint(
    q: str = Query(min_length=1),
    workspace_id: int | None = Query(default=None),
    limit: int = Query(default=50, ge=1, le=200),
    db: Session = Depends(get_db),
):
    return search_nodes(db, query=q, workspace_id=workspace_id, limit=limit)


@router.patch("/positions", response_model=list[NodeOut])
def batch_update_node_positions(
    payload: NodePositionsBatchUpdate, db: Session = Depends(get_db)
):
    updated_ids: list[int] = []
    for item in payload.positions:
        node = get_or_404(db, Node, item.id, "Node")
        node.x = item.x
        node.y = item.y
        updated_ids.append(node.id)
    db.commit()
    return (
        db.query(Node)
        .options(selectinload(Node.tags), selectinload(Node.notes))
        .filter(Node.id.in_(updated_ids))
        .order_by(Node.id)
        .all()
    )


@router.post("", response_model=NodeOut, status_code=status.HTTP_201_CREATED)
def create_node(payload: NodeCreate, db: Session = Depends(get_db)):
    ensure_workspace_exists(db, payload.workspace_id)
    _validate_group_for_workspace(db, payload.group_id, payload.workspace_id)

    node = Node(
        workspace_id=payload.workspace_id,
        type=payload.type,
        title=payload.title,
        link=payload.link,
        preview=payload.preview,
        node_metadata=serialize_json_field(payload.metadata),
        category=payload.category,
        group_id=payload.group_id,
        x=payload.x,
        y=payload.y,
        created_by=payload.created_by,
        created_why=payload.created_why,
        run_id=payload.run_id,
    )
    db.add(node)
    db.flush()

    seen_tags: set[str] = set()
    for raw_tag in payload.tags:
        clean_tag = raw_tag.strip()
        if clean_tag and clean_tag not in seen_tags:
            seen_tags.add(clean_tag)
            db.add(Tag(node_id=node.id, tag=clean_tag))

    db.flush()
    sync_node_search(db, node.id)
    db.commit()
    return _load_node_or_404(db, node.id)


@router.get("/{node_id}", response_model=NodeOut)
def get_node(node_id: int, db: Session = Depends(get_db)):
    return _load_node_or_404(db, node_id)


@router.patch("/{node_id}", response_model=NodeOut)
def update_node(node_id: int, payload: NodeUpdate, db: Session = Depends(get_db)):
    node = get_or_404(db, Node, node_id, "Node")
    updates = payload.model_dump(exclude_unset=True)

    if "group_id" in updates:
        _validate_group_for_workspace(db, updates["group_id"], node.workspace_id)

    if "metadata" in updates:
        node.node_metadata = serialize_json_field(updates.pop("metadata"))

    for field, value in updates.items():
        setattr(node, field, value)

    db.flush()
    sync_node_search(db, node.id)
    db.commit()
    return _load_node_or_404(db, node.id)


@router.delete("/{node_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_node(node_id: int, db: Session = Depends(get_db)):
    node = get_or_404(db, Node, node_id, "Node")
    db.delete(node)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
