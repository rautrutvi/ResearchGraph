"""Environment setup: gives each experiment its own Python environment."""
import subprocess
import sys
from pathlib import Path

from pydantic import BaseModel


class EnvResult(BaseModel):
    ok: bool
    python_path: str
    created: bool
    message: str


def env_python(experiment_dir) -> Path:
    sub = "Scripts/python.exe" if sys.platform == "win32" else "bin/python"
    return Path(experiment_dir) / ".venv" / sub


def setup_environment(experiment_dir, timeout: int = 900) -> EnvResult:
    """Main function Person 2 will call. Never raises; returns ok=False instead."""
    exp = Path(experiment_dir)
    requirements = exp / "requirements.txt"
    python = env_python(exp)
    marker = exp / ".venv" / ".ready"

    if not requirements.exists():
        return EnvResult(ok=False, python_path="", created=False,
                         message=f"No requirements.txt in {exp}")
    if python.exists() and marker.exists():
        return EnvResult(ok=True, python_path=str(python), created=False,
                         message="Environment already set up.")

    steps = [
        ("create environment", [sys.executable, "-m", "venv", str(exp / ".venv")]),
        ("install packages", [str(python), "-m", "pip", "install", "-r", str(requirements)]),
    ]
    try:
        for name, command in steps:
            done = subprocess.run(command, capture_output=True, text=True, timeout=timeout)
            if done.returncode != 0:
                return EnvResult(ok=False, python_path="", created=False,
                                 message=f"Failed to {name}: {done.stderr[-300:]}")
    except subprocess.TimeoutExpired:
        return EnvResult(ok=False, python_path="", created=False,
                         message=f"Timed out after {timeout} seconds.")
    except OSError as error:
        return EnvResult(ok=False, python_path="", created=False, message=str(error))

    marker.write_text("ok")
    return EnvResult(ok=True, python_path=str(python), created=True,
                     message="Environment created.")


if __name__ == "__main__":
    print(setup_environment("experiments/breast_cancer_svm").model_dump_json(indent=2))