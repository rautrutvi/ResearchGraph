"""Debugger agent: diagnoses failed experiments, applies safe fixes, remembers them."""

import re
from pathlib import Path
from typing import Literal

from pydantic import BaseModel, ValidationError

from agents.experiment_runner import RunResult, run_experiment
from agents.llm_client import LLMUnavailable, ask_llm
from agents.memory import find_fix, mark_fix_used, save_fix


ALLOWED_ARGS = ["--kernel", "--C", "--test-size", "--seed"]

SETTING_DEFAULTS = {
    "kernel": ("--kernel", "rbf"),
    "C": ("--C", "1.0"),
    "test_size": ("--test-size", "0.2"),
}


class Fix(BaseModel):
    action: Literal["set_arg", "pip_install", "manual"]
    arg: str = ""
    value: str = ""
    package: str = ""
    explanation: str = ""


class Diagnosis(BaseModel):
    error_text: str
    source: Literal["memory", "known_pattern", "llm", "none"]
    category: str
    fix: Fix | None = None


class DebugRun(BaseModel):
    result: RunResult
    retries: int
    fixed: bool
    args_used: list[str]
    diagnosis: Diagnosis | None = None


def fix_missing_module(match):
    package = match.group(1)

    return Fix(
        action="pip_install",
        package=package,
        explanation=f"Install '{package}' in the experiment environment (needs internet and approval).",
    )


def fix_invalid_setting(match):
    arg, value = SETTING_DEFAULTS[match.group(1)]

    return Fix(
        action="set_arg",
        arg=arg,
        value=value,
        explanation=f"Reset {arg} to the safe default {value}.",
    )


def fix_bad_path(match):
    return Fix(
        action="manual",
        explanation="Check that the file or folder path exists and is spelled correctly.",
    )


def fix_dataset(match):
    return Fix(
        action="manual",
        explanation="Check that the dataset file exists and is in the expected format.",
    )


PATTERNS = [
    ("missing_module", r"No module named '([^']+)'", fix_missing_module),
    ("invalid_setting", r"invalid (kernel|C|test_size)", fix_invalid_setting),
    (
        "bad_path",
        r"FileNotFoundError|No such file or directory|can't open file",
        fix_bad_path,
    ),
    (
        "dataset_error",
        r"(?i)dataset|\.csv|ParserError|EmptyDataError",
        fix_dataset,
    ),
]


LLM_PROMPT = """An experiment script failed. Reply with JSON only using these keys:
"action": "set_arg" or "manual",
"arg": the command-line option to change (only if action is set_arg),
"value": the new value as a string (only if action is set_arg),
"explanation": one short sentence.
Allowed options: {allowed}.

ERROR:
{error}
"""


def ask_ai_for_fix(error_line: str, text: str) -> Diagnosis:
    """Last resort: ask the local AI. Never crashes if the AI is offline or wrong."""

    unknown = Diagnosis(
        error_text=error_line,
        source="none",
        category="unknown",
    )

    prompt = LLM_PROMPT.format(
        allowed=", ".join(ALLOWED_ARGS),
        error=text[-800:],
    )

    try:
        fix = Fix.model_validate_json(
            ask_llm(prompt, want_json=True)
        )

    except (LLMUnavailable, ValidationError):
        return unknown

    if fix.action == "set_arg" and fix.arg not in ALLOWED_ARGS:
        fix = Fix(
            action="manual",
            explanation=fix.explanation,
        )

    return Diagnosis(
        error_text=error_line,
        source="llm",
        category="llm_suggestion",
        fix=fix,
    )


def diagnose(result: RunResult, experiment: str = "") -> Diagnosis:
    error_line = result.message or "unknown error"
    text = result.stderr or result.message

    remembered = find_fix(error_line, experiment)

    if remembered:
        return Diagnosis(
            error_text=error_line,
            source="memory",
            category="remembered",
            fix=Fix(**remembered["fix"]),
        )

    for category, pattern, build in PATTERNS:
        match = re.search(pattern, text)

        if match:
            return Diagnosis(
                error_text=error_line,
                source="known_pattern",
                category=category,
                fix=build(match),
            )

    return ask_ai_for_fix(error_line, text)


def apply_fix(args: list[str], fix: Fix):
    """Return new arguments, or None if this fix cannot be applied automatically."""

    if fix.action != "set_arg" or not fix.arg:
        return None

    new_args = list(args)

    if fix.arg in new_args:
        i = new_args.index(fix.arg)

        if i + 1 < len(new_args):
            new_args[i + 1] = fix.value
        else:
            new_args.append(fix.value)

    else:
        new_args += [fix.arg, fix.value]

    return new_args


def precheck_args(
    experiment: str,
    args: list[str] | None = None,
):
    """
    Before a run, check whether memory remembers a failed setting.

    Only replaces a value if it matches the bad value saved in memory.
    Returns (new_args, notes). Never raises.
    """

    from agents.memory import list_fixes

    new_args = list(args or [])
    notes = []

    try:
        entries = list_fixes(experiment)

    except Exception:
        return new_args, notes

    for entry in entries:
        try:
            fix = Fix(**entry["fix"])

        except Exception:
            continue

        if (
            fix.action != "set_arg"
            or not fix.arg
            or fix.arg not in new_args
        ):
            continue

        i = new_args.index(fix.arg)

        current = (
            new_args[i + 1]
            if i + 1 < len(new_args)
            else None
        )

        quoted = re.search(
            r"'([^']+)'",
            entry.get("example_error", ""),
        )

        if quoted is None or current != quoted.group(1):
            continue

        changed = apply_fix(new_args, fix)

        if changed:
            new_args = changed

            notes.append(
                f"Memory: {fix.arg} {current} failed before; "
                f"using {fix.value} instead."
            )

    return new_args, notes


def run_with_debugging(
    experiment_dir,
    args=None,
    timeout=120,
) -> DebugRun:
    """Main function Person 2 will call."""

    args = list(args or [])
    experiment = Path(experiment_dir).name

    # Check memory before running the experiment.
    args, memory_notes = precheck_args(experiment, args)

    # First experiment run.
    first = run_experiment(
        experiment_dir,
        args=args,
        timeout=timeout,
    )

    if first.status != "failed":
        return DebugRun(
            result=first,
            retries=0,
            fixed=False,
            args_used=args,
        )

    # Diagnose the first failure.
    diagnosis = diagnose(first, experiment)

    new_args = (
        apply_fix(args, diagnosis.fix)
        if diagnosis.fix
        else None
    )

    if new_args is None:
        return DebugRun(
            result=first,
            retries=0,
            fixed=False,
            args_used=args,
            diagnosis=diagnosis,
        )

    # Retry once with the suggested fix.
    second = run_experiment(
        experiment_dir,
        args=new_args,
        timeout=timeout,
    )

    worked = second.status == "success"

    if worked:
        if diagnosis.source == "memory":
            mark_fix_used(
                diagnosis.error_text,
                experiment,
            )

        else:
            save_fix(
                diagnosis.error_text,
                diagnosis.fix.model_dump(),
                experiment,
            )

    return DebugRun(
        result=second,
        retries=1,
        fixed=worked,
        args_used=new_args,
        diagnosis=diagnosis,
    )


if __name__ == "__main__":
    for attempt in (1, 2):
        run = run_with_debugging(
            "experiments/breast_cancer_svm",
            ["--kernel", "banana"],
        )

        print(
            f"Attempt {attempt}: "
            f"fixed={run.fixed}, "
            f"retries={run.retries}, "
            f"status={run.result.status}"
        )

        if run.diagnosis:
            print(
                f"   found by: "
                f"{run.diagnosis.source} "
                f"({run.diagnosis.category})"
            )

            print(
                f"   fix: "
                f"{run.diagnosis.fix.model_dump()}"
            )

        if run.result.metrics:
            print(
                "   accuracy:",
                run.result.metrics["accuracy"],
            )