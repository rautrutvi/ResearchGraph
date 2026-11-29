import json
from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, Field, field_validator


def parse_json_field(value: Any) -> Any:
    """Parse stored JSON text into Python objects when valid, otherwise return as-is."""
    if value is None or not isinstance(value, str):
        return value
    stripped = value.strip()
    if not stripped:
        return None
    if stripped.startswith("{") or stripped.startswith("["):
        try:
            return json.loads(stripped)
        except json.JSONDecodeError:
            return value
    return value


def serialize_json_field(value: Any) -> str | None:
    """Serialize dict/list/str values to text for LONGTEXT storage."""
    if value is None:
        return None
    if isinstance(value, str):
        return value
    return json.dumps(value)


# ------------------------------------------------------------------
# Workspaces
# ------------------------------------------------------------------


class WorkspaceCreate(BaseModel):
    name: str = Field(min_length=1, max_length=255)


class WorkspaceUpdate(BaseModel):
    name: str = Field(min_length=1, max_length=255)


class WorkspaceOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    created_at: datetime
    updated_at: datetime


# ------------------------------------------------------------------
# Research Groups
# ------------------------------------------------------------------


class GroupCreate(BaseModel):
    workspace_id: int
    name: str = Field(min_length=1, max_length=255)
    color: str | None = Field(default=None, max_length=50)


class GroupUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=255)
    color: str | None = Field(default=None, max_length=50)


class GroupOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    workspace_id: int
    name: str
    color: str | None


# ------------------------------------------------------------------
# Notes & Tags
# ------------------------------------------------------------------


class TagCreate(BaseModel):
    node_id: int
    tag: str = Field(min_length=1, max_length=255)


class TagOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    node_id: int
    tag: str


class NoteCreate(BaseModel):
    node_id: int
    kind: str = Field(default="note", min_length=1, max_length=50)
    text: str = Field(min_length=1)


class NoteUpdate(BaseModel):
    kind: str | None = Field(default=None, min_length=1, max_length=50)
    text: str | None = Field(default=None, min_length=1)


class NoteOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    node_id: int
    kind: str
    text: str
    created_at: datetime


# ------------------------------------------------------------------
# Nodes
# ------------------------------------------------------------------


class NodeCreate(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    workspace_id: int
    type: str = Field(min_length=1, max_length=50)
    title: str = Field(min_length=1, max_length=500)
    link: str | None = None
    preview: str | None = None
    metadata: dict[str, Any] | list[Any] | str | None = None
    category: str | None = Field(default=None, max_length=255)
    group_id: int | None = None
    x: float = 0.0
    y: float = 0.0
    created_by: str = Field(default="user", max_length=100)
    created_why: str | None = None
    run_id: int | None = None
    tags: list[str] = Field(default_factory=list)


class NodeUpdate(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    type: str | None = Field(default=None, min_length=1, max_length=50)
    title: str | None = Field(default=None, min_length=1, max_length=500)
    link: str | None = None
    preview: str | None = None
    metadata: dict[str, Any] | list[Any] | str | None = None
    category: str | None = Field(default=None, max_length=255)
    group_id: int | None = None
    x: float | None = None
    y: float | None = None
    created_by: str | None = Field(default=None, max_length=100)
    created_why: str | None = None
    run_id: int | None = None


class NodePositionItem(BaseModel):
    id: int
    x: float
    y: float


class NodePositionsBatchUpdate(BaseModel):
    positions: list[NodePositionItem] = Field(min_length=1)


class NodeOut(BaseModel):
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

    id: int
    workspace_id: int
    type: str
    title: str
    link: str | None
    preview: str | None
    metadata: Any = Field(default=None, validation_alias="node_metadata")
    category: str | None
    group_id: int | None
    x: float
    y: float
    created_by: str
    created_why: str | None
    run_id: int | None
    created_at: datetime
    tags: list[str] = Field(default_factory=list)
    notes: list[NoteOut] = Field(default_factory=list)

    @field_validator("metadata", mode="before")
    @classmethod
    def _parse_metadata(cls, value: Any) -> Any:
        return parse_json_field(value)

    @field_validator("tags", mode="before")
    @classmethod
    def _flatten_tags(cls, value: Any) -> list[str]:
        if not value:
            return []
        result: list[str] = []
        for item in value:
            if isinstance(item, str):
                result.append(item)
            elif hasattr(item, "tag"):
                result.append(item.tag)
        return result


class NodeSearchOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    node_id: int
    workspace_id: int
    title: str | None
    preview: str | None
    notes_text: str | None
    tags_text: str | None


# ------------------------------------------------------------------
# Edges
# ------------------------------------------------------------------


class EdgeCreate(BaseModel):
    workspace_id: int
    from_node: int
    to_node: int
    kind: str = Field(min_length=1, max_length=100)
    status: str = Field(default="suggested", max_length=50)
    created_by: str | None = Field(default="user", max_length=100)
    created_why: str | None = None


class EdgeUpdate(BaseModel):
    kind: str | None = Field(default=None, min_length=1, max_length=100)
    status: str | None = Field(default=None, min_length=1, max_length=50)
    created_why: str | None = None


class EdgeOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    workspace_id: int
    from_node: int
    to_node: int
    kind: str
    status: str
    created_by: str | None
    created_why: str | None
    created_at: datetime


# ------------------------------------------------------------------
# Workspace Graph Snapshot
# ------------------------------------------------------------------


class WorkspaceGraphOut(BaseModel):
    workspace: WorkspaceOut
    groups: list[GroupOut]
    nodes: list[NodeOut]
    edges: list[EdgeOut]


# ------------------------------------------------------------------
# Agent Runs, Scores, Score History
# ------------------------------------------------------------------


class AgentRunCreate(BaseModel):
    workspace_id: int
    agent_name: str = Field(min_length=1, max_length=255)
    task_type: str = Field(min_length=1, max_length=255)
    action: str = Field(min_length=1)
    reason: str | None = None
    status: str = Field(default="waiting_approval", max_length=50)
    result: str | None = None
    retries: int = 0
    rating: int | None = Field(default=None, ge=1, le=5)


class AgentRunUpdate(BaseModel):
    status: str | None = Field(default=None, max_length=50)
    result: str | None = None
    retries: int | None = Field(default=None, ge=0)
    rating: int | None = Field(default=None, ge=1, le=5)
    reason: str | None = None
    finished_at: datetime | None = None


class AgentRunOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    workspace_id: int
    agent_name: str
    task_type: str
    action: str
    reason: str | None
    status: str
    result: str | None
    retries: int
    rating: int | None
    started_at: datetime
    finished_at: datetime | None


class AgentScoreUpsert(BaseModel):
    score: float = Field(default=0.5, ge=0.0, le=1.0)
    runs_count: int = Field(default=0, ge=0)
    why: str | None = None


class AgentScoreOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    agent_name: str
    task_type: str
    score: float
    runs_count: int


class ScoreHistoryCreate(BaseModel):
    agent_name: str = Field(min_length=1, max_length=255)
    task_type: str = Field(min_length=1, max_length=255)
    old_score: float | None = None
    new_score: float | None = None
    why: str | None = None


class ScoreHistoryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    agent_name: str
    task_type: str
    old_score: float | None
    new_score: float | None
    why: str | None
    at: datetime


# ------------------------------------------------------------------
# Memory & Events
# ------------------------------------------------------------------


class MemoryCreate(BaseModel):
    workspace_id: int
    experiment_node_id: int | None = None
    outcome: str = Field(min_length=1, max_length=50)
    summary: str = Field(min_length=1)
    agent_name: str | None = Field(default=None, max_length=255)


class MemoryUpdate(BaseModel):
    experiment_node_id: int | None = None
    outcome: str | None = Field(default=None, min_length=1, max_length=50)
    summary: str | None = Field(default=None, min_length=1)
    agent_name: str | None = Field(default=None, max_length=255)


class MemoryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    workspace_id: int
    experiment_node_id: int | None
    outcome: str
    summary: str
    agent_name: str | None
    created_at: datetime


class EventCreate(BaseModel):
    workspace_id: int
    kind: str = Field(min_length=1, max_length=100)
    payload: dict[str, Any] | list[Any] | str | None = None


class EventOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    workspace_id: int
    kind: str
    payload: Any = None
    at: datetime

    @field_validator("payload", mode="before")
    @classmethod
    def _parse_payload(cls, value: Any) -> Any:
        return parse_json_field(value)
