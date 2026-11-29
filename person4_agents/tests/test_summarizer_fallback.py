"""Tests for the Summarizer fallback when the AI is unavailable."""
import agents.summarizer as summarizer
from agents.llm_client import LLMUnavailable
from agents.reader import PaperText


def make_paper():
    return PaperText(
        source_path="fake_paper.pdf",
        num_pages=1,
        full_text="Full text of the paper.",
        sections={"abstract": "This paper tests SVM on breast cancer data."},
    )


def ai_is_down(prompt, want_json=False):
    raise LLMUnavailable("Ollama is not running")


def test_scripted_fallback_when_ai_down_and_nothing_recorded(tmp_path, monkeypatch):
    monkeypatch.setattr(summarizer, "RECORDED_FILE", tmp_path / "recorded.json")
    monkeypatch.setattr(summarizer, "ask_llm", ai_is_down)
    result = summarizer.summarize_paper(make_paper())
    assert "SVM" in result.summary
    assert "scripted-fallback" in result.tags


def test_recorded_reply_is_used_when_ai_down(tmp_path, monkeypatch):
    monkeypatch.setattr(summarizer, "RECORDED_FILE", tmp_path / "recorded.json")
    good = '{"summary": "AI summary", "key_claims": ["a"], "methods": ["b"], "datasets": ["c"], "tags": ["d"]}'
    monkeypatch.setattr(summarizer, "ask_llm", lambda prompt, want_json=False: good)
    first = summarizer.summarize_paper(make_paper())
    assert first.summary == "AI summary"

    monkeypatch.setattr(summarizer.agents_cache_module, "CACHE_DIR", tmp_path / "wiped_cache") if hasattr(summarizer, "agents_cache_module") else None
    monkeypatch.setattr(summarizer, "cache_get", lambda namespace, key: None)
    monkeypatch.setattr(summarizer, "ask_llm", ai_is_down)
    second = summarizer.summarize_paper(make_paper())
    assert second.summary == "AI summary"