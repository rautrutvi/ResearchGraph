from fastapi import APIRouter, Depends, Response, status
from sqlalchemy.orm import Session, selectinload

from app.database import get_db
from app.models import Edge, Node, ResearchGroup, Workspace
from app.schemas import (
    WorkspaceCreate,
    WorkspaceGraphOut,
    WorkspaceOut,
    WorkspaceUpdate,
)
from app.services.common import get_or_404

router = APIRouter(prefix="/workspaces", tags=["Workspaces"])


@router.get("", response_model=list[WorkspaceOut])
def list_workspaces(db: Session = Depends(get_db)):
    return db.query(Workspace).order_by(Workspace.id).all()


@router.post("", response_model=WorkspaceOut, status_code=status.HTTP_201_CREATED)
def create_workspace(payload: WorkspaceCreate, db: Session = Depends(get_db)):
    workspace = Workspace(name=payload.name)
    db.add(workspace)
    db.commit()
    db.refresh(workspace)
    return workspace


@router.get("/{workspace_id}", response_model=WorkspaceOut)
def get_workspace(workspace_id: int, db: Session = Depends(get_db)):
    return get_or_404(db, Workspace, workspace_id, "Workspace")


@router.patch("/{workspace_id}", response_model=WorkspaceOut)
def update_workspace(
    workspace_id: int, payload: WorkspaceUpdate, db: Session = Depends(get_db)
):
    workspace = get_or_404(db, Workspace, workspace_id, "Workspace")
    workspace.name = payload.name
    db.commit()
    db.refresh(workspace)
    return workspace


@router.delete("/{workspace_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_workspace(workspace_id: int, db: Session = Depends(get_db)):
    workspace = get_or_404(db, Workspace, workspace_id, "Workspace")
    db.delete(workspace)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get("/{workspace_id}/graph", response_model=WorkspaceGraphOut)
def get_workspace_graph(workspace_id: int, db: Session = Depends(get_db)):
    """Return workspace metadata along with all groups, nodes (with tags/notes), and edges."""
    workspace = get_or_404(db, Workspace, workspace_id, "Workspace")
    groups = (
        db.query(ResearchGroup)
        .filter(ResearchGroup.workspace_id == workspace_id)
        .order_by(ResearchGroup.id)
        .all()
    )
    nodes = (
        db.query(Node)
        .options(selectinload(Node.tags), selectinload(Node.notes))
        .filter(Node.workspace_id == workspace_id)
        .order_by(Node.id)
        .all()
    )
    edges = (
        db.query(Edge)
        .filter(Edge.workspace_id == workspace_id)
        .order_by(Edge.id)
        .all()
    )
    return WorkspaceGraphOut(
        workspace=workspace,
        groups=groups,
        nodes=nodes,
        edges=edges,
    )


@router.get("/{workspace_id}/export")
def export_workspace_dossier(workspace_id: int, db: Session = Depends(get_db)):
    """Export workspace content as a formatted Markdown research dossier."""
    workspace = get_or_404(db, Workspace, workspace_id, "Workspace")
    nodes = (
        db.query(Node)
        .options(selectinload(Node.tags), selectinload(Node.notes))
        .filter(Node.workspace_id == workspace_id)
        .order_by(Node.lane, Node.id)
        .all()
    )
    edges = db.query(Edge).filter(Edge.workspace_id == workspace_id).all()

    md = [f"# Research Dossier: {workspace.name}", f"Generated: {workspace.created_at}", ""]
    md.append("## Overview")
    md.append(f"- **Total Nodes**: {len(nodes)}")
    md.append(f"- **Total Relationships**: {len(edges)}")
    md.append("")

    for lane in ["input", "summaries", "groups", "results"]:
        lane_nodes = [n for n in nodes if n.lane == lane]
        if lane_nodes:
            md.append(f"### Lane: {lane.upper()}")
            for n in lane_nodes:
                md.append(f"- **{n.title}** ({n.kind})")
                if n.content:
                    md.append(f"  {n.content}")
                if n.confidence is not None:
                    md.append(f"  *Confidence:* {n.confidence:.2f}")
                if n.tags:
                    md.append(f"  *Tags:* {', '.join(t.name for t in n.tags)}")
            md.append("")

    return Response(
        content="\n".join(md),
        media_type="text/markdown",
        headers={"Content-Disposition": f'attachment; filename="dossier-workspace-{workspace_id}.md"'},
    )
