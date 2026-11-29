"""Experiment runner: runs an experiment in its own environment, safely."""
import json
import subprocess
import sys
import time
from datetime import datetime
from pathlib import Path
from typing import Literal

from pydantic import BaseModel

from agents.environment_setup import env_python

LOG_DIR = Path(__file__).resolve().parent.parent / "data" / "logs"


class RunResult(BaseModel):
    status: Literal["success", "failed", "timeout", "error"]
    exit_code: int | None = None
    stdout: str = ""
    stderr: str = ""
    metrics: dict | None = None
    seconds: float = 0.0
    message: str = ""
    log_path: str = ""


def parse_metrics(stdout: str):
    """Find the last 'METRICS: {...}' line and return it as a dict."""
    for line in reversed(stdout.splitlines()):
        if line.startswith("METRICS:"):
            try:
                return json.loads(line[len("METRICS:"):])
            except json.JSONDecodeError:
                return None
    return None


def kill_process_tree(process) -> None:
    if sys.platform == "win32":
        subprocess.run(["taskkill", "/F", "/T", "/PID", str(process.pid)],
                       capture_output=True)
    else:
        process.kill()


def save_log(command, status, stdout, stderr) -> str:
    try:
        LOG_DIR.mkdir(parents=True, exist_ok=True)
        path = LOG_DIR / f"run_{datetime.now():%Y%m%d_%H%M%S_%f}.log"
        path.write_text(
            f"COMMAND: {' '.join(command)}\nSTATUS: {status}\n\n"
            f"--- STDOUT ---\n{stdout}\n\n--- STDERR ---\n{stderr}\n",
            encoding="utf-8",
        )
        return str(path)
    except OSError:
        return ""


def run_experiment(experiment_dir, args=None, script="run_experiment.py",
                   timeout=120, python_path=None) -> RunResult:
    """Main function Person 2 will call. Never raises; always returns a RunResult."""
    exp = Path(experiment_dir).resolve()
    python = Path(python_path) if python_path else env_python(exp)
    script_path = exp / script
    command = [str(python), str(script_path)] + [str(a) for a in (args or [])]

    if not python.exists():
        return RunResult(status="error",
                         message=f"Python not found: {python}. Run setup_environment first.")
    if not script_path.exists():
        return RunResult(status="error", message=f"Script not found: {script_path}")

    start = time.time()
    try:
        process = subprocess.Popen(command, stdout=subprocess.PIPE, stderr=subprocess.PIPE,
                                   text=True, encoding="utf-8", errors="replace")
    except OSError as error:
        return RunResult(status="error", message=str(error))

    timed_out = False
    try:
        stdout, stderr = process.communicate(timeout=timeout)
    except subprocess.TimeoutExpired:
        kill_process_tree(process)
        timed_out = True
        try:
            stdout, stderr = process.communicate(timeout=10)
        except subprocess.TimeoutExpired:
            stdout, stderr = "", ""
    seconds = round(time.time() - start, 2)

    metrics = None
    if timed_out:
        status, message = "timeout", f"Stopped after {timeout} seconds."
    else:
        metrics = parse_metrics(stdout)
        if process.returncode == 0 and metrics is not None:
            status, message = "success", "Experiment finished."
        elif process.returncode == 0:
            status, message = "failed", "Experiment finished but printed no METRICS line."
        else:
            lines = stderr.strip().splitlines()
            status, message = "failed", (lines[-1] if lines else "No error text.")

    return RunResult(
        status=status,
        exit_code=None if timed_out else process.returncode,
        stdout=stdout,
        stderr=stderr,
        metrics=metrics,
        seconds=seconds,
        message=message,
        log_path=save_log(command, status, stdout, stderr),
    )


if __name__ == "__main__":
    folder = "experiments/breast_cancer_svm"
    demos = [
        ("normal run", [], 120),
        ("bad setting", ["--kernel", "banana"], 120),
        ("too slow (0.1 s limit)", [], 0.1),
    ]
    for name, args, limit in demos:
        result = run_experiment(folder, args=args, timeout=limit)
        print(f"{name}: status={result.status}, exit_code={result.exit_code}, "
              f"seconds={result.seconds}")
        print("   message:", result.message)
        if result.metrics:
            print("   accuracy:", result.metrics["accuracy"])