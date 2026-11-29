import sys
from pathlib import Path

import pytest

from agents import experiment_runner
from agents.experiment_runner import parse_metrics, run_experiment

PROJECT = Path(__file__).resolve().parent.parent
REAL_EXPERIMENT = PROJECT / "experiments" / "breast_cancer_svm"
REAL_PYTHON = REAL_EXPERIMENT / ".venv" / "Scripts" / "python.exe"


@pytest.fixture(autouse=True)
def temp_logs(tmp_path, monkeypatch):
    monkeypatch.setattr(experiment_runner, "LOG_DIR", tmp_path / "logs")


def write_script(folder, code):
    (folder / "script.py").write_text(code)


def run(folder, **kwargs):
    return run_experiment(folder, script="script.py", python_path=sys.executable, **kwargs)


def test_parse_metrics_uses_last_metrics_line():
    out = 'hello\nMETRICS: {"a": 1}\nMETRICS: {"a": 2}\n'
    assert parse_metrics(out) == {"a": 2}


def test_parse_metrics_bad_input_gives_none():
    assert parse_metrics("METRICS: {broken") is None
    assert parse_metrics("no metrics here") is None


def test_success(tmp_path):
    write_script(tmp_path, 'import json\nprint("METRICS: " + json.dumps({"accuracy": 0.9}))\n')
    result = run(tmp_path)
    assert result.status == "success"
    assert result.metrics == {"accuracy": 0.9}
    assert result.exit_code == 0
    assert Path(result.log_path).exists()


def test_error_exit_is_failed_with_message(tmp_path):
    write_script(tmp_path, 'import sys\nsys.exit("ERROR: invalid kernel")\n')
    result = run(tmp_path)
    assert result.status == "failed"
    assert result.exit_code == 1
    assert "invalid kernel" in result.message


def test_crash_is_reported_not_raised(tmp_path):
    write_script(tmp_path, 'raise ValueError("boom")\n')
    result = run(tmp_path)
    assert result.status == "failed"
    assert "boom" in result.stderr


def test_hanging_script_is_stopped(tmp_path):
    write_script(tmp_path, "import time\ntime.sleep(60)\n")
    result = run(tmp_path, timeout=2)
    assert result.status == "timeout"
    assert result.seconds < 15


def test_missing_python_gives_error(tmp_path):
    write_script(tmp_path, "print('hi')\n")
    result = run_experiment(tmp_path, script="script.py", python_path=tmp_path / "nope.exe")
    assert result.status == "error"


def test_missing_script_gives_error(tmp_path):
    result = run(tmp_path)
    assert result.status == "error"


@pytest.mark.skipif(not REAL_PYTHON.exists(), reason="experiment environment not set up")
def test_real_experiment_matches_paper():
    result = run_experiment(REAL_EXPERIMENT)
    assert result.status == "success"
    assert result.metrics["accuracy"] == 0.9825
    assert result.metrics["test_errors"] == 2