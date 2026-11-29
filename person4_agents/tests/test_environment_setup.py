import subprocess

from agents import environment_setup
from agents.environment_setup import env_python, setup_environment


def make_experiment(tmp_path):
    (tmp_path / "requirements.txt").write_text("scikit-learn==1.9.1\n")
    return tmp_path


def test_missing_requirements_file(tmp_path):
    result = setup_environment(tmp_path)
    assert result.ok is False
    assert "requirements.txt" in result.message


def test_already_ready_skips_work(tmp_path, monkeypatch):
    exp = make_experiment(tmp_path)
    python = env_python(exp)
    python.parent.mkdir(parents=True)
    python.write_text("")
    (exp / ".venv" / ".ready").write_text("ok")

    def must_not_run(*args, **kwargs):
        raise AssertionError("should not run any command")

    monkeypatch.setattr(environment_setup.subprocess, "run", must_not_run)
    result = setup_environment(exp)
    assert result.ok is True
    assert result.created is False


def test_failed_command_is_reported_not_raised(tmp_path, monkeypatch):
    exp = make_experiment(tmp_path)

    def failing(command, **kwargs):
        return subprocess.CompletedProcess(command, 1, stdout="", stderr="no internet")

    monkeypatch.setattr(environment_setup.subprocess, "run", failing)
    result = setup_environment(exp)
    assert result.ok is False
    assert "no internet" in result.message


def test_timeout_is_reported_not_raised(tmp_path, monkeypatch):
    exp = make_experiment(tmp_path)

    def too_slow(command, **kwargs):
        raise subprocess.TimeoutExpired(cmd="pip", timeout=1)

    monkeypatch.setattr(environment_setup.subprocess, "run", too_slow)
    result = setup_environment(exp, timeout=1)
    assert result.ok is False
    assert "timed out" in result.message.lower()