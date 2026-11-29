"""Embedder: turns text into 384-number vectors, with a disk cache."""
import os
from pathlib import Path

_MODEL_FOLDER = (Path.home() / ".cache" / "huggingface" / "hub"
                 / "models--sentence-transformers--all-MiniLM-L6-v2")
if _MODEL_FOLDER.exists():
    os.environ.setdefault("HF_HUB_OFFLINE", "1")
from agents.cache import cache_get, cache_set, make_key

MODEL_NAME = "all-MiniLM-L6-v2"
_model = None


def _get_model():
    """Load the model only when first needed (it is slow to load)."""
    global _model
    if _model is None:
        from sentence_transformers import SentenceTransformer
        _model = SentenceTransformer(MODEL_NAME)
    return _model


def embed_texts(texts: list[str]) -> list[list[float]]:
    """Main function: one vector (list of 384 floats) per text."""
    results = [None] * len(texts)
    missing = []
    for i, text in enumerate(texts):
        saved = cache_get("embeddings", make_key(MODEL_NAME, text))
        if saved is not None:
            results[i] = saved
        else:
            missing.append(i)

    if missing:
        vectors = _get_model().encode([texts[i] for i in missing])
        for i, vector in zip(missing, vectors):
            results[i] = vector.tolist()
            cache_set("embeddings", make_key(MODEL_NAME, texts[i]), results[i])
    return results


def embed_text(text: str) -> list[float]:
    return embed_texts([text])[0]


if __name__ == "__main__":
    import time

    samples = ["SVM classifies tumors.", "A recipe for bread."]
    for attempt in (1, 2):
        start = time.time()
        vectors = embed_texts(samples)
        print(f"Run {attempt}: {len(vectors)} vectors of size {len(vectors[0])}, "
              f"{round(time.time() - start, 2)} seconds")