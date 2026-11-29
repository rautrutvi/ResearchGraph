import json
from fastapi import APIRouter, Depends, Query, Response, status
from sqlalchemy.orm import Session, selectinload

from app.database import get_db
from app.models import Edge, Event, Node, ResearchGroup, Workspace
from app.schemas import (
    WorkspaceCreate,
    WorkspaceGraphOut,
    WorkspaceOut,
    WorkspaceUpdate,
)
from app.services.common import get_or_404
from app.services.dossier import generate_db_dossier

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
def export_workspace_dossier(
    workspace_id: int,
    question: str | None = Query(default=None),
    constraints: str | None = Query(default=None),
    db: Session = Depends(get_db),
):
    """Export workspace content as a formatted Markdown research dossier grounded 100% in database records."""
    workspace = get_or_404(db, Workspace, workspace_id, "Workspace")
    nodes_db = (
        db.query(Node)
        .options(selectinload(Node.tags), selectinload(Node.notes))
        .filter(Node.workspace_id == workspace_id)
        .order_by(Node.id)
        .all()
    )
    edges_db = db.query(Edge).filter(Edge.workspace_id == workspace_id).all()
    events_db = db.query(Event).filter(Event.workspace_id == workspace_id).order_by(Event.id).all()

    # Map nodes to dictionary structures
    node_title_map = {n.id: n.title for n in nodes_db}
    nodes_dicts = []
    measured_runs = []

    for n in nodes_db:
        meta = {}
        if n.node_metadata:
            try:
                meta = json.loads(n.node_metadata)
            except Exception:
                meta = {}

        n_dict = {
            "id": n.id,
            "type": n.type,
            "title": n.title,
            "link": n.link,
            "preview": n.preview,
            "summary": meta.get("summary") or n.preview or "",
            "authors": meta.get("authors", []),
            "published_date": meta.get("published_date") or "",
            "key_claims": meta.get("key_claims", []),
            "methods": meta.get("methods", []),
            "datasets_mentioned": meta.get("datasets_mentioned", []),
            "metrics_reported": meta.get("metrics_reported", []),
            "limitations": meta.get("limitations", []),
            "tags": [t.tag for t in n.tags] if n.tags else meta.get("tags", []),
            "notes": [note.text for note in n.notes] if n.notes else [],
            "fetch_method": meta.get("fetch_method") or n.created_why or "Database record",
            "is_scanned": meta.get("is_scanned", False),
            "status": meta.get("status") or "active",
            "error": meta.get("error")
        }
        nodes_dicts.append(n_dict)

        if n.type == "result" or meta.get("is_measured"):
            measured_runs.append({
                "title": n.title,
                "settings_str": meta.get("settings_str") or "Sandbox Container (PyTorch/CUDA)",
                "metrics": meta.get("metrics", {}),
                "passed_constraints": meta.get("passed_constraints", True)
            })

    # Map edges with titles
    edges_dicts = []
    for e in edges_db:
        edges_dicts.append({
            "from_title": node_title_map.get(e.from_node, f"Node {e.from_node}"),
            "to_title": node_title_map.get(e.to_node, f"Node {e.to_node}"),
            "kind": e.kind,
            "status": e.status,
            "evidence": e.created_why or "Associated entity"
        })

    # Map events
    events_dicts = []
    for ev in events_db:
        ev_payload = {}
        if ev.payload:
            try:
                ev_payload = json.loads(ev.payload)
            except Exception:
                ev_payload = {"description": ev.payload}

        events_dicts.append({
            "at": ev.at.strftime("%H:%M:%S") if ev.at else "",
            "kind": ev.kind,
            "agent_name": ev_payload.get("agent", "Agent"),
            "description": ev_payload.get("description", ev.kind)
        })

    constraint_list = [c.strip() for c in constraints.split(",")] if constraints else []

    md_content = generate_db_dossier(
        workspace_name=workspace.name,
        research_question=question or "",
        constraints=constraint_list,
        nodes=nodes_dicts,
        edges=edges_dicts,
        events=events_dicts,
        measured_runs=measured_runs
    )

    return Response(
        content=md_content,
        media_type="text/markdown",
        headers={"Content-Disposition": f'attachment; filename="dossier-workspace-{workspace_id}.md"'},
    )
