from agents.scoring import save_score_change, update_score


def test_reason_shows_the_values_really_used():
    change = update_score(0.5, True, True, 5, -2)

    assert "usefulness=0.3" in change.reason
    assert "retries=0" in change.reason
    assert change.new_score == 0.65


def test_placeholder_does_not_claim_to_save():
    change = update_score(0.5, True, True, 0.2, 1)

    assert save_score_change("reader", change) is False