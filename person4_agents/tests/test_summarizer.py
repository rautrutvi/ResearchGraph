import json

import pytest

from agents import summarizer
from agents.reader import PaperText
from agents.summarizer import SummaryError, summarize_paper

GOOD = json.dumps({
    "summary": "A test summary.",
    "key_claims": ["claim one"],
    "methods": ["SVM"],
    "datasets": ["WDBC"],
    "tags": ["ml"],
})
BAD = '{"summary": "missing the other fields"}'


@pytest.fixture
def paper():
    return PaperText(source_path="x.pdf", num_pages=1, full_text="Some paper text.", sections={})


def make_fake_ai(replies):
    """Fake AI: returns the replies one by one and counts how often it is called."""
    calls = {"count": 0}

    def fake(prompt, want_json=False, timeout=300):
        reply = replies[min(calls["count"], len(replies) - 1)]
        calls["count"] += 1
        return reply

    return fake, calls


def test_valid_reply_is_accepted(paper, monkeypatch):
    fake, calls = make_fake_ai([GOOD])
    monkeypatch.setattr(summarizer, "ask_llm", fake)
    result = summarize_paper(paper)
    assert result.methods == ["SVM"]
    assert calls["count"] == 1


def test_second_call_uses_cache(paper, monkeypatch):
    fake, calls = make_fake_ai([GOOD])
    monkeypatch.setattr(summarizer, "ask_llm", fake)
    summarize_paper(paper)
    summarize_paper(paper)
    assert calls["count"] == 1  # the AI was only asked once


def test_bad_reply_is_retried(paper, monkeypatch):
    fake, calls = make_fake_ai([BAD, GOOD])
    monkeypatch.setattr(summarizer, "ask_llm", fake)
    result = summarize_paper(paper)
    assert result.summary == "A test summary."
    assert calls["count"] == 2


def test_always_bad_reply_raises_error(paper, monkeypatch):
    fake, calls = make_fake_ai([BAD])
    monkeypatch.setattr(summarizer, "ask_llm", fake)
    with pytest.raises(SummaryError):
        summarize_paper(paper)