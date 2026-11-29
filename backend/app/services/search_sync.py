from sqlalchemy import or_, text
from sqlalchemy.orm import Session

from app.database import get_db_manager
from app.models import Node, NodeSearch, Note, Tag


def sync_node_search(db: Session, node_id: int) -> None:
    """Keep the node_search table synchronized with node, notes, and tags."""
    node = db.get(Node, node_id)
    if node is None:
        db.query(NodeSearch).filter(NodeSearch.node_id == node_id).delete()
        return

    notes_text = " ".join(
        row[0] for row in db.query(Note.text).filter(Note.node_id == node_id).all()
    )
    tags_text = " ".join(
        row[0] for row in db.query(Tag.tag).filter(Tag.node_id == node_id).all()
    )

    search_row = db.get(NodeSearch, node_id)
    if search_row is None:
        search_row = NodeSearch(
            node_id=node.id,
            workspace_id=node.workspace_id,
            title=node.title,
            preview=node.preview,
            notes_text=notes_text,
            tags_text=tags_text,
        )
        db.add(search_row)
    else:
        search_row.workspace_id = node.workspace_id
        search_row.title = node.title
        search_row.preview = node.preview
        search_row.notes_text = notes_text
        search_row.tags_text = tags_text


def search_nodes(
    db: Session, query: str, workspace_id: int | None = None, limit: int = 50
) -> list[NodeSearch]:
    """Search nodes using MySQL FULLTEXT or SQLite case-insensitive LIKE."""
    term = query.strip()
    if not term:
        return []

    dialect = get_db_manager().dialect
    if dialect == "mysql":
        sql = (
            "SELECT node_id FROM node_search "
            "WHERE MATCH(title, preview, notes_text, tags_text) "
            "AGAINST (:q IN NATURAL LANGUAGE MODE)"
        )
        params: dict[str, object] = {"q": term, "limit": limit}
        if workspace_id is not None:
            sql += " AND workspace_id = :ws"
            params["ws"] = workspace_id
        sql += " LIMIT :limit"

        rows = db.execute(text(sql), params).fetchall()
        node_ids = [r[0] for r in rows]
        if not node_ids:
            return []
        items = db.query(NodeSearch).filter(NodeSearch.node_id.in_(node_ids)).all()
        by_id = {item.node_id: item for item in items}
        return [by_id[nid] for nid in node_ids if nid in by_id]

    pattern = f"%{term}%"
    stmt = db.query(NodeSearch).filter(
        or_(
            NodeSearch.title.ilike(pattern),
            NodeSearch.preview.ilike(pattern),
            NodeSearch.notes_text.ilike(pattern),
            NodeSearch.tags_text.ilike(pattern),
        )
    )
    if workspace_id is not None:
        stmt = stmt.filter(NodeSearch.workspace_id == workspace_id)
    return stmt.limit(limit).all()
