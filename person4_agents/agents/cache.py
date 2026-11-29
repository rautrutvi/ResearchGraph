"""Cache: save results to disk so repeats are instant and work offline."""

import hashlib
import json
from pathlib import Path


CACHE_DIR = Path(__file__).resolve().parent.parent / "data" / "cache"


def make_key(*parts: str) -> str:
    """Turn any text into a short, fixed-length name for the cache."""
    joined = "|".join(parts)
    return hashlib.sha256(joined.encode("utf-8")).hexdigest()[:16]


def _path(namespace: str, key: str) -> Path:
    return CACHE_DIR / namespace / f"{key}.json"


def cache_get(namespace: str, key: str):
    """Return the saved value, or None if nothing is saved."""
    path = _path(namespace, key)

    if path.exists():
        return json.loads(path.read_text(encoding="utf-8"))

    return None


def cache_set(namespace: str, key: str, value) -> None:
    """Save a value as JSON."""
    path = _path(namespace, key)
    path.parent.mkdir(parents=True, exist_ok=True)

    path.write_text(
        json.dumps(value, indent=2),
        encoding="utf-8"
    )