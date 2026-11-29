from agents import clusterer
from agents.clusterer import PaperInput, choose_k, cluster_papers


def fake_embed(texts):
    table = {"a": [0.0, 0.0], "b": [0.1, 0.0], "c": [10.0, 10.0], "d": [10.1, 10.0]}
    return [table[t] for t in texts]


def papers(*names):
    return [PaperInput(id=n, text=n) for n in names]


def groups(clusters):
    return {frozenset(c.paper_ids) for c in clusters}


def test_similar_papers_are_grouped(monkeypatch):
    monkeypatch.setattr(clusterer, "embed_texts", fake_embed)
    result = cluster_papers(papers("a", "b", "c", "d"), k=2)
    assert groups(result) == {frozenset({"a", "b"}), frozenset({"c", "d"})}


def test_two_papers_make_one_cluster_without_embedding(monkeypatch):
    def must_not_run(texts):
        raise AssertionError("should not embed")

    monkeypatch.setattr(clusterer, "embed_texts", must_not_run)
    result = cluster_papers(papers("a", "b"))
    assert len(result) == 1
    assert result[0].paper_ids == ["a", "b"]


def test_empty_list_gives_no_clusters():
    assert cluster_papers([]) == []


def test_k_is_capped_at_number_of_papers(monkeypatch):
    monkeypatch.setattr(clusterer, "embed_texts", fake_embed)
    assert len(cluster_papers(papers("a", "c", "d"), k=10)) == 3


def test_choose_k():
    assert choose_k(1) == 1
    assert choose_k(4) == 2
    assert choose_k(20) == 3