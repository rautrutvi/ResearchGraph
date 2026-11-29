"""Agent registry: which agents exist and their scores.

Person 3 placeholder: only _load() and _save() should change
when the real database contract arrives.
"""
import json
from pathlib import Path

from pydantic import BaseModel

from agents.scoring import START_SCORE, update_score

REGISTRY_FILE = Path(__file__).resolve().parent.parent / "data" / "registry" / "agents.json"

DEFAULT_AGENTS = {
    "reader": "Reads a PDF paper and extracts its text and sections",
    "summarizer": "Summarizes a paper and lists claims, methods and datasets",
    "clusterer": "Groups similar papers together",
    "linker": "Suggests links between similar papers",
    "debugger": "Runs an experiment and fixes known errors",
    "comparer": "Runs what-if changes and compares with the paper",
}
DEFAULT_KINDS = {
    "reader": "read",
    "summarizer": "summarize",
    "clusterer": "cluster",
    "linker": "link",
    "debugger": "experiment",
    "comparer": "compare",
}


class AgentInfo(BaseModel):
    name: str
    job: str
    kind: str = ""
    score: float = START_SCORE
    tasks_done: int = 0


def _load():
    try:
        return json.loads(REGISTRY_FILE.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return []


def _save(rows):
    REGISTRY_FILE.parent.mkdir(parents=True, exist_ok=True)
    REGISTRY_FILE.write_text(json.dumps(rows, indent=2), encoding="utf-8")


def get_agents():
    """Return all agents; create the default ones the first time."""
    rows = _load()
    if not rows:
       rows = [
            AgentInfo(name=n, job=j, kind=DEFAULT_KINDS[n]).model_dump()
            for n, j in DEFAULT_AGENTS.items()
        ]
    return [AgentInfo(**row) for row in rows]


def record_result(name, finished, approved, usefulness, retries):
    """Update one agent's score after a task and return the ScoreChange."""
    agents = get_agents()
    for agent in agents:
        if agent.name == name:
            change = update_score(agent.score, finished, approved, usefulness, retries)
            agent.score = change.new_score
            agent.tasks_done += 1
            _save([a.model_dump() for a in agents])
            return change
    raise KeyError(f"unknown agent: {name}")