"""Summarizer agent: paper text in, validated PaperSummary out."""

import json
from pathlib import Path

from pydantic import BaseModel, ValidationError

from agents.llm_client import ask_llm, LLMUnavailable
from agents.reader import PaperText, read_paper
from agents.cache import cache_get, cache_set, make_key

RECORDED_FILE = (Path(__file__).resolve().parent.parent
                 / "data" / "recorded" / "summaries.json")


class PaperSummary(BaseModel):
    summary: str
    key_claims: list[str]
    methods: list[str]
    datasets: list[str]
    tags: list[str]


class SummaryError(Exception):
    """Raised when the AI never gives a valid summary."""


PROMPT = """You are a research assistant. Read the paper text and reply with JSON only.
Use exactly these keys:
"summary": a string of 2-3 sentences,
"key_claims": a list of strings (the main findings),
"methods": a list of strings (algorithms or techniques used),
"datasets": a list of strings (datasets used),
"tags": a list of 3-6 short lowercase strings.
Only use facts that appear in the text. Do not invent numbers.

PAPER TEXT:
{text}
"""


def build_input(paper: PaperText) -> str:
    """Pick the most useful parts. Small models forget long text."""

    results = paper.sections.get("results", "")[:1500]
    conclusion = paper.sections.get("conclusion", "")[:800]

    return paper.full_text[:3500] + "\n...\n" + results + "\n...\n" + conclusion


def _load_recorded() -> dict:
    """Read recorded AI replies. A missing or broken file means 'nothing recorded'."""
    try:
        return json.loads(RECORDED_FILE.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}


def record_summary(key: str, summary: "PaperSummary") -> None:
    """Keep a copy of a good AI summary outside the cache folder."""
    data = _load_recorded()
    data[key] = summary.model_dump()
    RECORDED_FILE.parent.mkdir(parents=True, exist_ok=True)
    RECORDED_FILE.write_text(json.dumps(data, indent=2), encoding="utf-8")


def fallback_summary(paper: PaperText, key: str) -> "PaperSummary":
    """Used only when the AI is unavailable: recorded reply first, then a scripted one."""
    saved = _load_recorded().get(key)
    if saved is not None:
        try:
            return PaperSummary.model_validate(saved)
        except ValidationError:
            pass
    abstract = paper.sections.get("abstract", "") or paper.full_text
    return PaperSummary(
        summary=abstract[:400].strip() or "No text available.",
        key_claims=[],
        methods=[],
        datasets=[],
        tags=["scripted-fallback"],
    )

def summarize_paper(paper: PaperText, max_tries: int = 2) -> PaperSummary:
    """Main function Person 2 will call."""

    text = build_input(paper)
    key = make_key(PROMPT, text)

    saved = cache_get("summaries", key)
    if saved is not None:
        return PaperSummary.model_validate(saved)

    prompt = PROMPT.format(text=text)
    last_error = ""

    for attempt in range(1, max_tries + 1):
        try:
            raw = ask_llm(prompt, want_json=True)
        except LLMUnavailable:
            return fallback_summary(paper, key)   

        try:
            result = PaperSummary.model_validate_json(raw)

        except ValidationError as error:
            last_error = str(error)
            prompt += f"\n\nYour last reply was invalid: {last_error}\nTry again."
            continue

        cache_set("summaries", key, result.model_dump())
        record_summary(key, result)
        return result

    raise SummaryError(
        f"No valid summary after {max_tries} tries: {last_error}"
    )


if __name__ == "__main__":

    import time

    start = time.time()

    paper = read_paper("data/papers/entezari_breast_cancer.pdf")

    result = summarize_paper(paper)

    print(result.model_dump_json(indent=2))
    print("Seconds:", round(time.time() - start, 1))