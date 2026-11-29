import pytest

from agents.scoring import START_SCORE, compute_reward, update_score


def test_new_agent_starts_neutral():
    assert START_SCORE == 0.5


def test_worked_example():
    change = update_score(0.5, True, True, 0.2, 1)
    assert change.reward == pytest.approx(0.85)
    assert change.new_score == pytest.approx(0.605)


def test_doing_nothing_gives_zero_reward():
    change = update_score(0.5, False, False, 0.0, 0)
    assert change.reward == 0.0
    assert change.new_score == pytest.approx(0.35)


def test_reward_is_clamped_between_0_and_1():
    assert compute_reward(True, True, 5.0, 0) == 1.0
    assert compute_reward(False, False, 0.0, 10) == 0.0


def test_each_retry_costs_005():
    no_retry = compute_reward(True, True, 0.1, 0)
    two_retries = compute_reward(True, True, 0.1, 2)
    assert no_retry - two_retries == pytest.approx(0.10)


def test_reason_shows_the_numbers():
    change = update_score(0.5, True, True, 0.2, 1)
    assert "0.7 x 0.5" in change.reason
    assert str(change.new_score) in change.reason