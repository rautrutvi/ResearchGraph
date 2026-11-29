from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Edge, Node
from app.schemas import EdgeCreate, EdgeOut, EdgeUpdate
from app.services.common import ensure_workspace_exists, get_or_404

router = APIRouter(prefix="/edges", tags=["Edges"])


@router.get("", response_model=list[EdgeOut])
def list_edges(
    workspace_id: int | None = Query(default=None),
    edge_status: str | None = Query(default=None, alias="status"),
    db: Session = Depends(get_db),
):
    stmt = db.query(Edge)
    if workspace_id is not None:
        stmt = stmt.filter(Edge.workspace_id == workspace_id)
    if edge_status is not None:
        stmt = stmt.filter(Edge.status == edge_status)
    return stmt.order_by(Edge.id).all()


@router.post("", response_model=EdgeOut, status_code=status.HTTP_201_CREATED)
def create_edge(payload: EdgeCreate, db: Session = Depends(get_db)):
    ensure_workspace_exists(db, payload.workspace_id)
    from_node = get_or_404(db, Node, payload.from_node, "Source node")
    to_node = get_or_404(db, Node, payload.to_node, "Target node")
    if (
        from_node.workspace_id != payload.workspace_id
        or to_node.workspace_id != payload.workspace_id
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Both connected nodes must belong to the target workspace",
        )

    edge = Edge(
        workspace_id=payload.workspace_id,
        from_node=payload.from_node,
        to_node=payload.to_node,
        kind=payload.kind,
        status=payload.status,
        created_by=payload.created_by,
        created_why=payload.created_why,
    )
    db.add(edge)
    db.commit()
    db.refresh(edge)
    return edge


@router.get("/{edge_id}", response_model=EdgeOut)
def get_edge(edge_id: int, db: Session = Depends(get_db)):
    return get_or_404(db, Edge, edge_id, "Edge")


@router.patch("/{edge_id}", response_model=EdgeOut)
def update_edge(edge_id: int, payload: EdgeUpdate, db: Session = Depends(get_db)):
    edge = get_or_404(db, Edge, edge_id, "Edge")
    updates = payload.model_dump(exclude_unset=True)
    for field, value in updates.items():
        setattr(edge, field, value)
    db.commit()
    db.refresh(edge)
    return edge


@router.delete("/{edge_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_edge(edge_id: int, db: Session = Depends(get_db)):
    edge = get_or_404(db, Edge, edge_id, "Edge")
    db.delete(edge)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
