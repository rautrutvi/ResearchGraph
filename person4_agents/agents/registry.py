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

SPECIALIST_AFTER_FAILURES = 3
RETIRE_BELOW_SCORE = 0.2
RETIRE_AFTER_TASKS = 5


class AgentInfo(BaseModel):
    name: str
    job: str
    kind: str = ""
    score: float = START_SCORE
    tasks_done: int = 0
    consecutive_failures: int = 0
    retired: bool = False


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


def _add_specialist(agents, base):
    """Add one specialist agent for base's kind, unless it already exists."""
    name = f"{base.kind}_specialist"
    for a in agents:
        if a.name == name:
            return
    agents.append(
        AgentInfo(
            name=name,
            job=f"Specialist for {base.kind} steps, created after "
                f"repeated failures of {base.name}",
            kind=base.kind,
        )
    )


def record_result(name, finished, approved, usefulness, retries):
    """Update one agent's score after a task and return the ScoreChange.

    Also applies two accepted rules:
    - 3 failed tasks in a row: add a specialist agent of the same kind
    - score below 0.2 after at least 5 tasks: retire the agent
    """
    agents = get_agents()
    for agent in agents:
        if agent.name == name:
            change = update_score(agent.score, finished, approved, usefulness, retries)
            agent.score = change.new_score
            agent.tasks_done += 1

            if finished:
                agent.consecutive_failures = 0
            else:
                agent.consecutive_failures += 1

            if agent.consecutive_failures >= SPECIALIST_AFTER_FAILURES:
                _add_specialist(agents, agent)
                agent.consecutive_failures = 0

            if (agent.tasks_done >= RETIRE_AFTER_TASKS
                    and agent.score < RETIRE_BELOW_SCORE):
                agent.retired = True

            _save([a.model_dump() for a in agents])
            return change
    raise KeyError(f"unknown agent: {name}")


def choose_agent(kind):
    """Return the best-scoring agent of this kind that is not retired.

    Returns None if there is none. On equal scores the first one wins.
    """
    best = None
    for agent in get_agents():
        if agent.kind == kind and not agent.retired:
            if best is None or agent.score > best.score:
                best = agent
    return best