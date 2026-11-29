import pytest

import agents.cache
import agents.comparer
import agents.memory
import agents.summarizer


@pytest.fixture(autouse=True)
def temp_cache(tmp_path, monkeypatch):
    monkeypatch.setattr(agents.cache, "CACHE_DIR", tmp_path / "cache")
    monkeypatch.setattr(agents.memory, "MEMORY_FILE", tmp_path / "memory" / "fixes.json")
    monkeypatch.setattr(agents.comparer, "RESULTS_DIR", tmp_path / "results")
    monkeypatch.setattr(agents.summarizer, "RECORDED_FILE", tmp_path / "recorded" / "summaries.json")