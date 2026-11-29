import numpy as np

from agents import embedder


class FakeModel:
    def __init__(self):
        self.calls = 0
        self.last_batch_size = 0

    def encode(self, texts):
        self.calls += 1
        self.last_batch_size = len(texts)
        return np.array([[float(len(t)), 1.0, 0.0] for t in texts])


def test_one_vector_per_text(monkeypatch):
    monkeypatch.setattr(embedder, "_get_model", lambda: FakeModel())
    vectors = embedder.embed_texts(["a", "bb", "ccc"])
    assert len(vectors) == 3
    assert vectors[2][0] == 3.0


def test_second_call_uses_cache(monkeypatch):
    fake = FakeModel()
    monkeypatch.setattr(embedder, "_get_model", lambda: fake)
    embedder.embed_texts(["hello"])
    embedder.embed_texts(["hello"])
    assert fake.calls == 1


def test_only_new_texts_are_encoded(monkeypatch):
    fake = FakeModel()
    monkeypatch.setattr(embedder, "_get_model", lambda: fake)
    embedder.embed_texts(["a"])
    embedder.embed_texts(["a", "bb"])
    assert fake.calls == 2
    assert fake.last_batch_size == 1  # only "bb" was new