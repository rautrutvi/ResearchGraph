import pytest

from agents import registry


@pytest.fixture(autouse=True)
def temp_registry(tmp_path, monkeypatch):
    monkeypatch.setattr(registry, "REGISTRY_FILE", tmp_path / "agents.json")


def fail(name="reader"):
    registry.record_result(name, False, False, 0, 0)


def succeed(name="reader"):
    registry.record_result(name, True, True, 0.2, 0)


def names():
    return [a.name for a in registry.get_agents()]


def get(name):
    return next(a for a in registry.get_agents() if a.name == name)


def test_no_specialist_after_two_failures():
    fail()
    fail()
    assert "read_specialist" not in names()


def test_specialist_created_after_three_failures_in_a_row():
    for _ in range(3):
        fail()
    assert "read_specialist" in names()
    assert get("read_specialist").kind == "read"


def test_success_resets_the_failure_count():
    fail()
    fail()
    succeed()
    fail()
    fail()
    assert "read_specialist" not in names()


def test_specialist_is_created_only_once():
    for _ in range(6):
        fail()
    assert names().count("read_specialist") == 1


def test_not_retired_before_five_tasks():
    for _ in range(4):
        fail()
    agent = get("reader")
    assert agent.score < 0.2
    assert agent.tasks_done == 4
    assert agent.retired is False


def test_retired_after_five_tasks_with_low_score():
    for _ in range(5):
        fail()
    assert get("reader").retired is True


def test_good_agent_is_not_retired():
    for _ in range(6):
        succeed()
    assert get("reader").retired is False


def test_choose_agent_returns_best_scoring_agent():
    for _ in range(3):
        fail()
    # reader now has a low score; the new specialist starts at 0.5
    assert registry.choose_agent("read").name == "read_specialist"


def test_choose_agent_skips_retired_agents():
    for _ in range(5):
        fail()
    chosen = registry.choose_agent("read")
    assert chosen.name == "read_specialist"
    assert chosen.retired is False


def test_choose_agent_unknown_kind_returns_none():
    assert registry.choose_agent("nothing") is None


def test_unknown_agent_still_raises_keyerror():
    with pytest.raises(KeyError):
        registry.record_result("nobody", True, True, 0.2, 0)