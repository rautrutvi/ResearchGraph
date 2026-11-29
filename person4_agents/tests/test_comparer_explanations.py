import pytest

from agents import comparer
from agents.comparer import find_problem, run_what_if
from agents.experiment_runner import RunResult
from agents.llm_client import LLMUnavailable

FACTS = (
    "Accuracy dropped from 0.9825 to 0.9474, "
    "and test errors rose from 2 to 6."
)
GOOD = FACTS + " Scaling puts all features on a similar range."
NUMBERS = ["0.9825", "0.9474"]

BAD_DEMO_TEXT = (
    "The setting that was changed is the '--no-scale' setting, "
    "which removes scaling from the SVM. This change likely caused "
    "the result to change because features with very large numbers "
    "dominated the original model, and removing scaling allowed the "
    "model to better handle these extreme values, leading to a "
    "decrease in accuracy."
)


def metrics(accuracy, errors, kernel="rbf", seconds=1.0):
    return {
        "accuracy": accuracy,
        "test_errors": errors,
        "n_test": 114,
        "seconds": seconds,
        "settings": {
            "kernel": kernel,
            "C": 1.0,
            "test_size": 0.2,
            "seed": 42,
            "scaled": True,
        },
    }


def success(m):
    return RunResult(
        status="success",
        exit_code=0,
        metrics=m,
        message="Experiment finished.",
    )


def fake_run(experiment_dir, args=None, timeout=120):
    args = args or []

    if "--kernel" in args and args[args.index("--kernel") + 1] == "linear":
        return success(metrics(0.9649, 4, "linear"))

    if "--no-scale" in args:
        return success(metrics(0.9474, 6))

    return success(metrics(0.9825, 2))


@pytest.fixture(autouse=True)
def fakes(monkeypatch):
    def llm_offline(*args, **kwargs):
        raise LLMUnavailable("offline")

    monkeypatch.setattr(comparer, "run_experiment", fake_run)
    monkeypatch.setattr(comparer, "ask_llm", llm_offline)


def test_find_problem_accepts_good_text():
    assert find_problem(GOOD, FACTS, "worse", NUMBERS) is None


def test_find_problem_rejects_unknown_numbers():
    text = (
        "Accuracy dropped from 0.9825 to 0.9474, "
        "and test errors rose from 2 to 7."
    )
    assert "number" in find_problem(text, FACTS, "worse", NUMBERS)


def test_find_problem_rejects_wrong_direction():
    text = (
        "Accuracy improved from 0.9825 to 0.9474, "
        "and test errors rose from 2 to 6."
    )
    assert "contradicts" in find_problem(text, FACTS, "worse", NUMBERS)


def test_find_problem_rejects_unsupported_wording():
    assert find_problem(BAD_DEMO_TEXT, FACTS, "worse", NUMBERS) is not None


def test_find_problem_rejects_long_text():
    text = " ".join(
        ["Accuracy dropped from 0.9825 to 0.9474."] * 4
    )
    assert "sentences" in find_problem(text, FACTS, "worse", NUMBERS)


def test_find_problem_rejects_missing_required_marker():
    text = (
        "Accuracy dropped from 0.9825 to 0.9474, "
        "and test errors rose from 2 to 6."
    )
    problem = find_problem(
        text,
        FACTS,
        "worse",
        ["0.9825", "0.9474", "similar range"],
    )
    assert "missing required text" in problem


def test_find_problem_accepts_required_marker():
    text = (
        "Accuracy dropped from 0.9825 to 0.9474, "
        "and test errors rose from 2 to 6. "
        "Scaling puts all features on a similar range."
    )
    assert find_problem(
        text,
        FACTS,
        "worse",
        ["0.9825", "0.9474", "similar range"],
    ) is None


def test_unsupported_ai_claims_are_rejected(monkeypatch):
    monkeypatch.setattr(
        comparer,
        "ask_llm",
        lambda *a, **k: BAD_DEMO_TEXT,
    )

    result = run_what_if(
        "experiments/exp1",
        {"--no-scale": None},
    )

    assert result.explanation_source == "scripted"
    assert "extreme" not in result.explanation
    assert "from 0.9825 to 0.9474" in result.explanation


def test_rejected_reply_is_cached_so_ai_is_asked_once(monkeypatch):
    calls = {"n": 0}

    def bad_llm(prompt, want_json=False, timeout=300):
        calls["n"] += 1
        return BAD_DEMO_TEXT

    monkeypatch.setattr(comparer, "ask_llm", bad_llm)

    first = run_what_if(
        "experiments/exp1",
        {"--no-scale": None},
    )
    second = run_what_if(
        "experiments/exp1",
        {"--no-scale": None},
    )

    assert first.explanation_source == "scripted"
    assert second.explanation_source == "cache"
    assert second.explanation == first.explanation
    assert calls["n"] == 1


def test_scripted_explanation_states_before_and_after_numbers():
    result = run_what_if(
        "experiments/exp1",
        {"--no-scale": None},
    )

    assert result.explanation_source == "scripted"
    assert "dropped from 0.9825 to 0.9474" in result.explanation
    assert "rose from 2 to 6" in result.explanation
    assert "similar range" in result.explanation


def test_linear_explanation_mentions_missing_paper_reference():
    result = run_what_if(
        "experiments/exp1",
        {"--kernel": "linear"},
    )

    assert "from 0.9825 to 0.9649" in result.explanation
    assert "boundary" in result.explanation
    assert "no reference result for the linear kernel" in result.explanation
    assert "not suitable" not in result.explanation