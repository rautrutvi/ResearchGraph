import pytest

from agents import registry


@pytest.fixture(autouse=True)
def temp_registry(tmp_path, monkeypatch):
    """Every test uses a temporary registry file, never the real one."""
    monkeypatch.setattr(registry, "REGISTRY_FILE", tmp_path / "agents.json")


def test_first_call_creates_six_agents_at_neutral_score():
    agents = registry.get_agents()
    assert len(agents) == 6
    assert all(a.score == 0.5 and a.tasks_done == 0 for a in agents)


def test_second_call_does_not_duplicate_agents():
    registry.get_agents()
    assert len(registry.get_agents()) == 6


def test_record_result_updates_score_and_is_saved():
    change = registry.record_result("reader", True, True, 0.2, 1)
    assert change.new_score == pytest.approx(0.605)
    reader = next(a for a in registry.get_agents() if a.name == "reader")
    assert reader.score == pytest.approx(0.605)
    assert reader.tasks_done == 1


def test_other_agents_are_not_changed():
    registry.record_result("reader", True, True, 0.2, 1)
    others = [a for a in registry.get_agents() if a.name != "reader"]
    assert all(a.score == 0.5 and a.tasks_done == 0 for a in others)


def test_unknown_agent_raises_error():
    with pytest.raises(KeyError):
        registry.record_result("nobody", True, True, 0.2, 0)


def test_damaged_file_is_ignored_and_defaults_return():
    registry.REGISTRY_FILE.write_text("this is not json", encoding="utf-8")
    assert len(registry.get_agents()) == 6