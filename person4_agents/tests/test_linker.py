import pytest

from agents import linker
from agents.clusterer import PaperInput
from agents.linker import suggest_links


def fake_embed(texts):
    table = {"a": [1.0, 0.0], "b": [0.9, 0.1], "c": [0.0, 1.0]}
    return [table[t] for t in texts]


def papers(*names):
    return [PaperInput(id=n, text=n) for n in names]


@pytest.fixture(autouse=True)
def use_fake_embeddings(monkeypatch):
    monkeypatch.setattr(linker, "embed_texts", fake_embed)


def test_only_similar_pair_is_linked():
    links = suggest_links(papers("a", "b", "c"), threshold=0.5)
    assert len(links) == 1
    assert {links[0].source_id, links[0].target_id} == {"a", "b"}


def test_links_are_always_suggested():
    links = suggest_links(papers("a", "b"), threshold=0.5)
    assert all(link.status == "suggested" for link in links)


def test_high_threshold_gives_no_links():
    assert suggest_links(papers("a", "b", "c"), threshold=0.999999) == []


def test_fewer_than_two_papers_gives_no_links():
    assert suggest_links(papers("a")) == []
    assert suggest_links([]) == []


def test_links_sorted_best_first():
    links = suggest_links(papers("a", "b", "c"), threshold=-1.0)
    scores = [link.score for link in links]
    assert scores == sorted(scores, reverse=True)