"""Reward scoring for agents. Pure maths, no storage yet."""
from pydantic import BaseModel

START_SCORE = 0.5       # a brand-new agent starts neutral
FINISHED_POINTS = 0.4
APPROVED_POINTS = 0.3
MAX_USEFULNESS = 0.3
RETRY_PENALTY = 0.05
OLD_WEIGHT = 0.7
REWARD_WEIGHT = 0.3


class ScoreChange(BaseModel):
    old_score: float
    reward: float
    new_score: float
    reason: str


def compute_reward(finished, approved, usefulness, retries):
    """Add up the points, subtract retries, keep the result between 0 and 1."""
    usefulness = min(max(usefulness, 0.0), MAX_USEFULNESS)
    reward = 0.0
    if finished:
        reward += FINISHED_POINTS
    if approved:
        reward += APPROVED_POINTS
    reward += usefulness
    reward -= RETRY_PENALTY * max(retries, 0)
    return round(min(max(reward, 0.0), 1.0), 4)


def update_score(old_score, finished, approved, usefulness, retries):
    """new score = 0.7 x old + 0.3 x reward, with a plain-words reason."""
    # Limit the inputs first, so the reason shows the values really used.
    usefulness = min(max(usefulness, 0.0), MAX_USEFULNESS)
    retries = max(retries, 0)
    reward = compute_reward(finished, approved, usefulness, retries)
    new_score = round(OLD_WEIGHT * old_score + REWARD_WEIGHT * reward, 4)
    reason = (
        f"finished={finished}, approved={approved}, "
        f"usefulness={usefulness}, retries={retries} -> reward {reward}; "
        f"0.7 x {old_score} + 0.3 x {reward} = {new_score}"
    )
    return ScoreChange(
        old_score=old_score, reward=reward, new_score=new_score, reason=reason
    )


def save_score_change(agent_name, change):
    """Placeholder until Person 3 gives the database contract.

    Saves nothing and returns False, so nobody thinks it was stored.
    """
    return False