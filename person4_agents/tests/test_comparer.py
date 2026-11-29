import json
from pathlib import Path

import pytest

from agents import comparer
from agents.comparer import (
    apply_changes,
    compare_metrics,
    compare_with_paper,
    run_what_if,
)
from agents.experiment_runner import RunResult
from agents.llm_client import LLMUnavailable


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

    if "--kernel" in args:
        kernel = args[args.index("--kernel") + 1]

        if kernel == "banana":
            return RunResult(
                status="failed",
                exit_code=1,
                message="ERROR: invalid kernel 'banana'",
            )

        if kernel == "linear":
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


def test_apply_changes_replaces_and_appends():
    result = apply_changes(
        ["--kernel", "rbf"],
        {"--kernel": "linear", "--C": "2"},
    )

    assert result == ["--kernel", "linear", "--C", "2"]


def test_apply_changes_adds_flag_once():
    assert apply_changes([], {"--no-scale": None}) == ["--no-scale"]

    assert apply_changes(
        ["--no-scale"],
        {"--no-scale": None},
    ) == ["--no-scale"]


def test_compare_metrics_worse():
    d = compare_metrics(
        metrics(0.9825, 2),
        metrics(0.9474, 6, seconds=1.5),
    )

    assert d["accuracy_change"] == -0.0351
    assert d["test_errors_change"] == 4
    assert d["seconds_change"] == 0.5
    assert d["trend"] == "worse"


def test_paper_match():
    paper = compare_with_paper(metrics(0.9825, 2))

    assert paper["verdict"] == "matches"
    assert paper["paper_accuracy"] == 0.9825


def test_paper_below():
    assert compare_with_paper(
        metrics(0.9474, 6)
    )["verdict"] == "below_paper"


def test_paper_no_reference_for_linear():
    assert compare_with_paper(
        metrics(0.9649, 4, "linear")
    )["verdict"] == "no_reference"


def test_what_if_saves_old_and_new_side_by_side():
    result = run_what_if(
        "experiments/exp1",
        {"--no-scale": None},
    )

    assert result.status == "success"
    assert result.new_args == ["--no-scale"]
    assert result.baseline_metrics["accuracy"] == 0.9825
    assert result.new_metrics["accuracy"] == 0.9474
    assert result.differences["trend"] == "worse"
    assert result.paper["verdict"] == "below_paper"
    assert result.explanation_source == "scripted"
    assert "scaling" in result.explanation.lower()
    assert "similar range" in result.explanation
    assert "paper accuracy" in result.explanation.lower()

    saved = json.loads(Path(result.saved_to).read_text())

    assert len(saved) == 1
    assert saved[0]["baseline"]["metrics"]["accuracy"] == 0.9825
    assert saved[0]["new"]["metrics"]["accuracy"] == 0.9474


def test_second_result_is_appended():
    run_what_if("experiments/exp1", {"--no-scale": None})

    result = run_what_if(
        "experiments/exp1",
        {"--kernel": "linear"},
    )

    assert len(json.loads(Path(result.saved_to).read_text())) == 2


def test_llm_explanation_is_used_then_cached(monkeypatch):
    calls = {"n": 0}

    valid_explanation = (
        "Accuracy dropped from 0.9825 to 0.9474, "
        "and test errors rose from 2 to 6. "
        "Scaling puts all features on a similar range; "
        "this run turned scaling off. "
        "Paper accuracy for the rbf kernel is 0.9825; "
        "ours is 0.9474 (below paper)."
    )

    def fake_llm(prompt, want_json=False, timeout=300):
        calls["n"] += 1
        return valid_explanation

    monkeypatch.setattr(comparer, "ask_llm", fake_llm)

    first = run_what_if(
        "experiments/exp1",
        {"--no-scale": None},
    )

    second = run_what_if(
        "experiments/exp1",
        {"--no-scale": None},
    )

    assert first.explanation_source == "llm"
    assert first.explanation == valid_explanation
    assert "similar range" in first.explanation
    assert "paper accuracy" in first.explanation.lower()

    assert second.explanation_source == "cache"
    assert calls["n"] == 1


def test_empty_llm_reply_falls_back_to_scripted(monkeypatch):
    monkeypatch.setattr(
        comparer,
        "ask_llm",
        lambda *a, **k: "   ",
    )

    result = run_what_if(
        "experiments/exp1",
        {"--no-scale": None},
    )

    assert result.explanation_source == "scripted"


def test_failed_new_run_is_reported():
    result = run_what_if(
        "experiments/exp1",
        {"--kernel": "banana"},
    )

    assert result.status == "failed"
    assert "banana" in result.message
    assert result.differences == {}
    assert result.baseline_metrics is not None
    assert result.saved_to == ""


def test_unknown_option_is_rejected(monkeypatch):
    def must_not_run(*args, **kwargs):
        raise AssertionError("should not run")

    monkeypatch.setattr(comparer, "run_experiment", must_not_run)

    result = run_what_if(
        "experiments/exp1",
        {"--evil": "1"},
    )

    assert result.status == "error"
    assert "--evil" in result.message


def test_baseline_failure_is_reported():
    result = run_what_if(
        "experiments/exp1",
        {"--kernel": "linear"},
        baseline_args=["--kernel", "banana"],
    )

    assert result.status == "failed"
    assert result.message.startswith("Baseline")