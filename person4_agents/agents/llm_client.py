"""LLM client: the only file that talks to Ollama."""
import requests

OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "llama3.2:3b"


class LLMUnavailable(Exception):
    """Raised when the AI model cannot be reached."""


def ask_llm(prompt: str, want_json: bool = False, timeout: int = 300) -> str:
    payload = {
        "model": MODEL_NAME,
        "prompt": prompt,
        "stream": False,
        "options": {"temperature": 0},
    }
    if want_json:
        payload["format"] = "json"
    try:
        response = requests.post(OLLAMA_URL, json=payload, timeout=timeout)
        response.raise_for_status()
    except requests.RequestException as error:
        raise LLMUnavailable(str(error)) from error
    return response.json()["response"]


if __name__ == "__main__":
    import time

    start = time.time()
    reply = ask_llm(
        'Return JSON with one key "greeting" containing a short hello.',
        want_json=True,
    )
    print("Reply:", reply)
    print("Seconds:", round(time.time() - start, 1))