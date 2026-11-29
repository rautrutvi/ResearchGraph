import pytest

from agents import registry
from agents.controller import run_request


@pytest.fixture(autouse=True)
def temp_registry(tmp_path, monkeypatch):
    monkeypatch.setattr(registry, "REGISTRY_FILE", tmp_path / "agents.json")


def ok_handlers():
    return {
        "read": lambda ctx: "text",
        "summarize": lambda ctx: "summary",
    }


def get(name):
    return next(a for a in registry.get_agents() if a.name == name)


def test_default_does_not_touch_registry():
    run_request("summarize this pdf", ok_handlers())
    assert get("reader").tasks_done == 0
    assert get("summarizer").tasks_done == 0


def test_use_registry_records_each_finished_step():
    out = run_request("summarize this pdf", ok_handlers(), use_registry=True)
    assert [s["status"] for s in out["steps"]] == ["done", "done"]
    assert get("reader").tasks_done == 1
    assert get("summarizer").tasks_done == 1
    assert get("reader").score == pytest.approx(0.47)


def test_failed_step_is_recorded_as_failure():
    def boom(ctx):
        raise RuntimeError("bad")

    handlers = {"read": boom, "summarize": lambda ctx: "summary"}
    out = run_request("summarize this pdf", handlers, use_registry=True)
    assert [s["status"] for s in out["steps"]] == ["failed", "skipped"]
    assert get("reader").tasks_done == 1
    assert get("reader").consecutive_failures == 1
    assert get("reader").score < 0.5
    assert get("summarizer").tasks_done == 0


def test_controller_picks_best_scoring_agent():
    for _ in range(3):
        registry.record_result("reader", False, False, 0, 0)
    assert "read_specialist" in [a.name for a in registry.get_agents()]

    out = run_request("summarize this pdf", ok_handlers(), use_registry=True)
    assert out["steps"][0]["agent"] == "read_specialist"
    assert get("read_specialist").tasks_done == 1