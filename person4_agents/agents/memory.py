"""Memory: remembers past errors and the fixes that worked.

PERSON 3 PLACEHOLDER: _load() and _save() use a local JSON file so the demo
works offline. When Person 3 shares the memory contract, replace those two
functions (and nothing else) with calls to their functions.
"""
import json
import re
from datetime import datetime
from pathlib import Path

MEMORY_FILE = Path(__file__).resolve().parent.parent / "data" / "memory" / "fixes.json"


def make_signature(error_text: str) -> str:
    """Turn an error message into a pattern: quoted words -> *, numbers -> N."""
    text = error_text.lower()
    text = re.sub(r"'[^']*'|\"[^\"]*\"", "*", text)
    text = re.sub(r"\d+(\.\d+)?", "N", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text[:150]


def _load() -> list[dict]:
    if not MEMORY_FILE.exists():
        return []
    try:
        data = json.loads(MEMORY_FILE.read_text(encoding="utf-8"))
    except json.JSONDecodeError:
        return []
    return data if isinstance(data, list) else []


def _save(entries: list[dict]) -> None:
    MEMORY_FILE.parent.mkdir(parents=True, exist_ok=True)
    MEMORY_FILE.write_text(json.dumps(entries, indent=2), encoding="utf-8")


def save_fix(error_text: str, fix: dict, experiment: str = "") -> dict:
    """Remember a fix. Saving the same error again updates it, never duplicates."""
    entries = _load()
    signature = make_signature(error_text)
    now = datetime.now().isoformat(timespec="seconds")
    for entry in entries:
        if entry["signature"] == signature and entry["experiment"] == experiment:
            entry["fix"] = fix
            entry["updated_at"] = now
            _save(entries)
            return entry
    entry = {
        "signature": signature,
        "example_error": error_text[:300],
        "experiment": experiment,
        "fix": fix,
        "times_used": 0,
        "created_at": now,
        "updated_at": now,
    }
    entries.append(entry)
    _save(entries)
    return entry


def find_fix(error_text: str, experiment: str = "") -> dict | None:
    """Return the remembered entry for this kind of error, or None."""
    signature = make_signature(error_text)
    for entry in _load():
        if entry["signature"] == signature and entry["experiment"] == experiment:
            return entry
    return None


def list_fixes(experiment: str | None = None) -> list[dict]:
    """All remembered fixes, optionally only for one experiment."""
    entries = _load()
    if experiment is None:
        return entries
    return [e for e in entries if e["experiment"] == experiment]


def mark_fix_used(error_text: str, experiment: str = "") -> None:
    entries = _load()
    signature = make_signature(error_text)
    for entry in entries:
        if entry["signature"] == signature and entry["experiment"] == experiment:
            entry["times_used"] += 1
    _save(entries)
    