"""Comparer / What-if agent: change a setting, rerun, compare, explain.

PERSON 3 PLACEHOLDER: save_comparison() writes a local JSON file so the demo
works offline. Replace its body with Person 3's save-experiment-result function
once we have their contract.
"""
import json
import re
from datetime import datetime
from pathlib import Path
from typing import Literal

from pydantic import BaseModel, Field

from agents.cache import cache_get, cache_set, make_key
from agents.experiment_runner import run_experiment
from agents.llm_client import LLMUnavailable, ask_llm

RESULTS_DIR = Path(__file__).resolve().parent.parent / "data" / "results"
ALLOWED_OPTIONS = ["--kernel", "--C", "--test-size", "--seed", "--no-scale"]

# Entezari (arXiv:1807.01334), Table 1: SVM test misclassifications out of 114.
PAPER_TEST_SIZE = 114
PAPER_SVM_ERRORS = {"rbf": 2, "poly": 3, "sigmoid": 9}
TOLERANCE = 0.01

# What each setting does, in plain words.
SETTING_HINTS = {
    "--no-scale": "Scaling puts all features on a similar range, and this run turned scaling off.",
    "--kernel": "The kernel decides what shape of boundary the SVM can draw between the two classes.",
    "--C": "C sets how strictly the SVM avoids mistakes on the training data.",
    "--test-size": "The test size sets what share of the data is held back for testing.",
    "--seed": "The seed picks which random train/test split is used.",
}

# Short phrases an AI explanation must keep.
REQUIRED_MARKERS = {
    "--no-scale": "similar range",
    "--kernel": "boundary",
    "--C": "strictly",
    "--test-size": "held back",
    "--seed": "random",
}

# An AI explanation is rejected if it uses wording that claims a cause or an opinion...
UNSUPPORTED_PHRASES = [
    "because", "due to", "likely", "suggests", "suggesting", "indicating",
    "caused", "as a result", "typically", "dominat", "extreme",
    "better handle", "not suitable", "unsuitable", "not well suited",
    "not performing well", "overfit", "underfit",
]

# ...or words that point the wrong way for the observed result.
WRONG_DIRECTION_WORDS = {
    "worse": ["improv", "better"],
    "better": ["worse", "dropped", "decreas", "declin"],
    "same": ["improv", "better", "worse", "dropped", "decreas", "declin"],
}

NUMBER_PATTERN = re.compile(r"\d+(?:\.\d+)?")
MAX_SENTENCES = 3
MAX_CHARS = 700

EXPLAIN_PROMPT = """Rewrite the facts below as 2-3 short, simple sentences for a beginner.
Keep all three parts: the result numbers, the description of the setting,
and the paper comparison.
Keep the numbers and these phrases exactly as written when they appear:
similar range, boundary, strictly, held back, random, no reference result.
Do not add any reason, cause, number or opinion.
Do not use the words 'because', 'likely', 'suggests', 'caused' or 'due to'.
Reply with the sentences only.

FACTS:
{facts}
"""


class WhatIfResult(BaseModel):
    status: Literal["success", "failed", "error"]
    message: str = ""
    experiment: str = ""
    changes: dict[str, str | None] = Field(default_factory=dict)
    baseline_args: list[str] = Field(default_factory=list)
    new_args: list[str] = Field(default_factory=list)
    baseline_metrics: dict | None = None
    new_metrics: dict | None = None
    differences: dict = Field(default_factory=dict)
    paper: dict | None = None
    explanation: str = ""
    explanation_source: Literal["llm", "cache", "scripted", ""] = ""
    saved_to: str = ""


def apply_changes(args: list[str], changes: dict) -> list[str]:
    """Return a new argument list with the changes applied."""
    new_args = list(args)

    for option, value in changes.items():
        if value is None:
            if option not in new_args:
                new_args.append(option)
        elif option in new_args:
            i = new_args.index(option)
            if i + 1 < len(new_args):
                new_args[i + 1] = str(value)
            else:
                new_args.append(str(value))
        else:
            new_args += [option, str(value)]

    return new_args


def compare_metrics(old: dict, new: dict) -> dict:
    change = round(new["accuracy"] - old["accuracy"], 4)
    trend = "better" if change > 0 else "worse" if change < 0 else "same"

    return {
        "accuracy_change": change,
        "test_errors_change": new["test_errors"] - old["test_errors"],
        "seconds_change": round(new["seconds"] - old["seconds"], 2),
        "trend": trend,
    }


def compare_with_paper(metrics: dict) -> dict:
    kernel = metrics.get("settings", {}).get("kernel", "")

    if kernel not in PAPER_SVM_ERRORS:
        return {
            "kernel": kernel,
            "verdict": "no_reference",
            "note": f"The paper has no reference result for the {kernel} kernel.",
        }

    paper_accuracy = round(1 - PAPER_SVM_ERRORS[kernel] / PAPER_TEST_SIZE, 4)
    difference = round(metrics["accuracy"] - paper_accuracy, 4)

    if abs(difference) <= TOLERANCE:
        verdict = "matches"
    elif difference > 0:
        verdict = "above_paper"
    else:
        verdict = "below_paper"

    return {
        "kernel": kernel,
        "paper_accuracy": paper_accuracy,
        "our_accuracy": metrics["accuracy"],
        "difference": difference,
        "verdict": verdict,
    }


def paper_sentence(paper: dict) -> str:
    if paper["verdict"] == "no_reference":
        return paper["note"]

    return (
        f"Paper accuracy for the {paper['kernel']} kernel is "
        f"{paper['paper_accuracy']}; ours is {paper['our_accuracy']} "
        f"({paper['verdict'].replace('_', ' ')})."
    )


def result_sentence(baseline: dict, new: dict) -> str:
    """One sentence with the real before/after numbers. No reasons."""
    old_acc, new_acc = baseline["accuracy"], new["accuracy"]
    old_err, new_err = baseline["test_errors"], new["test_errors"]

    if new_acc > old_acc:
        acc = f"Accuracy rose from {old_acc} to {new_acc}"
    elif new_acc < old_acc:
        acc = f"Accuracy dropped from {old_acc} to {new_acc}"
    else:
        acc = f"Accuracy stayed at {old_acc}"

    if new_err > old_err:
        err = f"test errors rose from {old_err} to {new_err}"
    elif new_err < old_err:
        err = f"test errors fell from {old_err} to {new_err}"
    else:
        err = f"test errors stayed at {old_err}"

    return f"{acc}, and {err}."


def scripted_explanation(
    changes: dict,
    baseline: dict,
    new: dict,
    paper: dict,
) -> str:
    """Fact-only explanation built from our own numbers. Always safe to show."""
    parts = [result_sentence(baseline, new)]
    parts += [SETTING_HINTS[option] for option in changes]
    parts.append(paper_sentence(paper))

    return " ".join(parts)


def find_problem(
    text: str,
    facts: str,
    trend: str,
    must_include: list[str],
):
    """Return what is wrong with an AI explanation, or None if acceptable."""
    clean = text.strip()
    lowered = clean.lower()

    if not clean:
        return "empty reply"

    if len(clean) > MAX_CHARS:
        return "too long"

    sentences = [
        sentence
        for sentence in re.split(r"(?<=[.!?])\s+", clean)
        if sentence
    ]

    if len(sentences) > MAX_SENTENCES:
        return f"more than {MAX_SENTENCES} sentences"

    for phrase in UNSUPPORTED_PHRASES:
        if phrase in lowered:
            return f"unsupported wording: '{phrase}'"

    for word in WRONG_DIRECTION_WORDS.get(trend, []):
        if word in lowered:
            return f"wording contradicts the result: '{word}'"

    allowed = set(NUMBER_PATTERN.findall(facts))

    for number in NUMBER_PATTERN.findall(clean):
        if number not in allowed:
            return f"number not in the facts: {number}"

    for needed in must_include:
        if needed not in clean:
            return f"missing required text: {needed}"

    return None


def explain_difference(changes, baseline, new, diffs, paper):
    """Returns (text, source): cache, checked AI text, or scripted text."""
    facts = scripted_explanation(changes, baseline, new, paper)
    prompt = EXPLAIN_PROMPT.format(facts=facts)
    key = make_key("explain-v2", prompt)
    trend = diffs["trend"]

    must_include = [
        str(baseline["accuracy"]),
        str(new["accuracy"]),
    ]
    must_include += [REQUIRED_MARKERS[o] for o in changes]
    if paper["verdict"] == "no_reference":
        must_include.append("no reference result")
    else:
        must_include.append("Paper accuracy")

    saved = cache_get("explanations", key)

    if saved:
        text = saved.get("text", "")
        if text == facts or find_problem(
            text, facts, trend, must_include
        ) is None:
            return text, "cache"

    try:
        reply = ask_llm(prompt).strip()
    except LLMUnavailable:
        return facts, "scripted"

    if not reply:
        return facts, "scripted"

    if find_problem(reply, facts, trend, must_include) is None:
        cache_set("explanations", key, {"text": reply})
        return reply, "llm"

    # The AI answered, but broke the rules. Cache the safe scripted version.
    cache_set("explanations", key, {"text": facts})
    return facts, "scripted"


def save_comparison(result: WhatIfResult) -> str:
    """Save old and new results side by side. Returns the file path ('' on failure)."""
    try:
        RESULTS_DIR.mkdir(parents=True, exist_ok=True)
        path = RESULTS_DIR / f"{result.experiment}_whatif.json"
        entries = []

        if path.exists():
            try:
                entries = json.loads(path.read_text(encoding="utf-8"))
            except json.JSONDecodeError:
                entries = []

            if not isinstance(entries, list):
                entries = []

        entries.append({
            "saved_at": datetime.now().isoformat(timespec="seconds"),
            "changes": result.changes,
            "baseline": {
                "args": result.baseline_args,
                "metrics": result.baseline_metrics,
            },
            "new": {
                "args": result.new_args,
                "metrics": result.new_metrics,
            },
            "differences": result.differences,
            "paper": result.paper,
            "explanation": result.explanation,
            "explanation_source": result.explanation_source,
        })

        path.write_text(
            json.dumps(entries, indent=2),
            encoding="utf-8",
        )
        return str(path)

    except OSError:
        return ""


def run_what_if(
    experiment_dir,
    changes: dict,
    baseline_args=None,
    timeout=120,
) -> WhatIfResult:
    """Main function Person 2 will call. Never raises; always returns a WhatIfResult."""
    experiment = Path(experiment_dir).name
    baseline_args = [str(a) for a in (baseline_args or [])]
    changes = {
        key: (None if value is None else str(value))
        for key, value in changes.items()
    }
    new_args = apply_changes(baseline_args, changes)

    def make(status, message, **extra):
        return WhatIfResult(
            status=status,
            message=message,
            experiment=experiment,
            changes=changes,
            baseline_args=baseline_args,
            new_args=new_args,
            **extra,
        )

    unknown = [
        option for option in changes
        if option not in ALLOWED_OPTIONS
    ]

    if unknown:
        return make(
            "error",
            f"Unknown option(s): {unknown}. Allowed: {ALLOWED_OPTIONS}",
        )

    baseline = run_experiment(
        experiment_dir,
        args=baseline_args,
        timeout=timeout,
    )

    if baseline.status != "success":
        return make(
            "failed",
            f"Baseline run failed: {baseline.message}",
        )

    new = run_experiment(
        experiment_dir,
        args=new_args,
        timeout=timeout,
    )

    if new.status != "success":
        return make(
            "failed",
            f"New run failed: {new.message}",
            baseline_metrics=baseline.metrics,
        )

    diffs = compare_metrics(baseline.metrics, new.metrics)
    paper = compare_with_paper(new.metrics)

    text, source = explain_difference(
        changes,
        baseline.metrics,
        new.metrics,
        diffs,
        paper,
    )

    result = make(
        "success",
        "What-if finished.",
        baseline_metrics=baseline.metrics,
        new_metrics=new.metrics,
        differences=diffs,
        paper=paper,
        explanation=text,
        explanation_source=source,
    )

    result.saved_to = save_comparison(result)
    return result


if __name__ == "__main__":
    folder = "experiments/breast_cancer_svm"

    for changes in (
        {"--no-scale": None},
        {"--kernel": "linear"},
        {"--no-scale": None},
    ):
        result = run_what_if(folder, changes)
        print("Changes:", result.changes, "->", result.status)

        if result.status != "success":
            print("   ", result.message)
            continue

        print(
            f"   accuracy {result.baseline_metrics['accuracy']} "
            f"-> {result.new_metrics['accuracy']} "
            f"({result.differences['trend']}, "
            f"errors {result.differences['test_errors_change']:+d})"
        )
        print("   paper:", result.paper["verdict"])
        print(
            f"   explanation ({result.explanation_source}): "
            f"{result.explanation}"
        )
        print("   saved to:", result.saved_to)