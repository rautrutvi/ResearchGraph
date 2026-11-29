import json

import pytest

from agents import debugger
from agents.debugger import Fix, apply_fix, diagnose, run_with_debugging
from agents.experiment_runner import RunResult
from agents.llm_client import LLMUnavailable
from agents.memory import find_fix, save_fix

KERNEL_ERROR = "ERROR: invalid kernel 'banana'. Choose one of ['linear', 'poly', 'rbf', 'sigmoid']"


def failed(message, stderr=None):
    return RunResult(status="failed", exit_code=1, stderr=stderr or message, message=message)


def success():
    return RunResult(status="success", exit_code=0, metrics={"accuracy": 0.98},
                     message="Experiment finished.")


@pytest.fixture(autouse=True)
def no_llm(monkeypatch):
    def unavailable(*args, **kwargs):
        raise LLMUnavailable("offline")

    monkeypatch.setattr(debugger, "ask_llm", unavailable)


def make_fake_runner(calls):
    def fake(experiment_dir, args=None, timeout=120):
        calls.append(list(args or []))
        if "banana" in (args or []):
            return failed(KERNEL_ERROR)
        return success()

    return fake


def test_missing_module_pattern():
    msg = "ModuleNotFoundError: No module named 'foo'"
    d = diagnose(failed(msg, "Traceback (most recent call last):\n" + msg))
    assert d.source == "known_pattern"
    assert d.category == "missing_module"
    assert d.fix.action == "pip_install"
    assert d.fix.package == "foo"


def test_invalid_kernel_pattern():
    d = diagnose(failed(KERNEL_ERROR))
    assert d.category == "invalid_setting"
    assert (d.fix.action, d.fix.arg, d.fix.value) == ("set_arg", "--kernel", "rbf")


def test_bad_path_is_manual():
    d = diagnose(failed("FileNotFoundError: [Errno 2] No such file or directory: 'data.csv'"))
    assert d.category == "bad_path"
    assert d.fix.action == "manual"


def test_dataset_error_is_manual():
    d = diagnose(failed("pandas.errors.ParserError: Error tokenizing data"))
    assert d.category == "dataset_error"
    assert d.fix.action == "manual"


def test_memory_beats_patterns():
    save_fix(KERNEL_ERROR,
             {"action": "set_arg", "arg": "--kernel", "value": "linear", "explanation": "learned"},
             "exp1")
    d = diagnose(failed(KERNEL_ERROR), "exp1")
    assert d.source == "memory"
    assert d.fix.value == "linear"


def test_unknown_error_asks_llm(monkeypatch):
    reply = json.dumps({"action": "set_arg", "arg": "--C", "value": "2", "explanation": "try larger C"})
    monkeypatch.setattr(debugger, "ask_llm", lambda *a, **k: reply)
    d = diagnose(failed("SomethingWeirdError: nobody knows"))
    assert d.source == "llm"
    assert d.fix.arg == "--C"


def test_llm_cannot_choose_unknown_option(monkeypatch):
    reply = json.dumps({"action": "set_arg", "arg": "--evil", "value": "1", "explanation": "x"})
    monkeypatch.setattr(debugger, "ask_llm", lambda *a, **k: reply)
    d = diagnose(failed("SomethingWeirdError: nobody knows"))
    assert d.fix.action == "manual"


def test_llm_unavailable_gives_no_fix():
    d = diagnose(failed("SomethingWeirdError: nobody knows"))
    assert d.source == "none"
    assert d.fix is None


def test_apply_fix_replaces_existing_value():
    fix = Fix(action="set_arg", arg="--kernel", value="rbf")
    assert apply_fix(["--kernel", "banana", "--C", "2"], fix) == ["--kernel", "rbf", "--C", "2"]


def test_apply_fix_appends_missing_option():
    fix = Fix(action="set_arg", arg="--kernel", value="rbf")
    assert apply_fix(["--C", "2"], fix) == ["--C", "2", "--kernel", "rbf"]


def test_apply_fix_ignores_non_arg_fixes():
    assert apply_fix([], Fix(action="manual")) is None
    assert apply_fix([], Fix(action="pip_install", package="x")) is None


def test_failure_is_fixed_retried_and_remembered(monkeypatch):
    monkeypatch.setattr(debugger, "run_experiment", make_fake_runner([]))
    run = run_with_debugging("exp1", ["--kernel", "banana"])
    assert run.fixed is True
    assert run.retries == 1
    assert run.args_used == ["--kernel", "rbf"]
    assert run.result.status == "success"
    assert find_fix(KERNEL_ERROR, "exp1") is not None


def test_second_run_reuses_memory(monkeypatch):
    monkeypatch.setattr(debugger, "run_experiment", make_fake_runner([]))
    run_with_debugging("exp1", ["--kernel", "banana"])
    run = run_with_debugging("exp1", ["--kernel", "banana"])
    assert run.retries == 0
    assert run.args_used == ["--kernel", "rbf"]
    assert run.result.status == "success"
    assert run.diagnosis is None


def test_success_needs_no_debugging(monkeypatch):
    calls = []
    monkeypatch.setattr(debugger, "run_experiment", make_fake_runner(calls))
    run = run_with_debugging("exp1", ["--kernel", "rbf"])
    assert run.retries == 0
    assert run.diagnosis is None
    assert len(calls) == 1


def test_unfixable_failure_is_not_retried(monkeypatch):
    calls = []

    def always_fails(experiment_dir, args=None, timeout=120):
        calls.append(1)
        return failed("SomethingWeirdError")

    monkeypatch.setattr(debugger, "run_experiment", always_fails)
    run = run_with_debugging("exp1", [])
    assert run.fixed is False
    assert run.retries == 0
    assert len(calls) == 1