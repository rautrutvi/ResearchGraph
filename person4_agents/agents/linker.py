"""Linker agent: suggests links between similar papers (never auto-accepts)."""
from typing import Literal

from pydantic import BaseModel
from sklearn.metrics.pairwise import cosine_similarity

from agents.clusterer import PaperInput
from agents.embedder import embed_texts

DEFAULT_THRESHOLD = 0.5


class LinkSuggestion(BaseModel):
    source_id: str
    target_id: str
    score: float
    status: Literal["suggested"] = "suggested"
    reason: str


def score_all_pairs(papers: list[PaperInput]) -> list[tuple[str, str, float]]:
    """Cosine similarity for every pair of papers, each pair counted once."""
    if len(papers) < 2:
        return []
    vectors = embed_texts([p.text for p in papers])
    matrix = cosine_similarity(vectors)
    pairs = []
    for i in range(len(papers)):
        for j in range(i + 1, len(papers)):
            pairs.append((papers[i].id, papers[j].id, round(float(matrix[i][j]), 3)))
    return pairs


def suggest_links(papers: list[PaperInput], threshold: float = DEFAULT_THRESHOLD) -> list[LinkSuggestion]:
    """Main function Person 2 will call."""
    links = []
    for source, target, score in score_all_pairs(papers):
        if score >= threshold:
            links.append(LinkSuggestion(
                source_id=source,
                target_id=target,
                score=score,
                reason=f"Cosine similarity {score} is at or above threshold {threshold}.",
            ))
    return sorted(links, key=lambda link: link.score, reverse=True)


if __name__ == "__main__":
    demo = [
        PaperInput(id="svm1", text="Support vector machines classify breast cancer tumors."),
        PaperInput(id="svm2", text="SVM models detect malignant tumors from cell measurements."),
        PaperInput(id="cook1", text="A recipe for baking sourdough bread with flour and water."),
        PaperInput(id="cook2", text="How to bake bread: mixing dough and proofing it."),
    ]
    print("All pair scores:")
    for a, b, score in score_all_pairs(demo):
        print(" ", a, b, score)
    print("Suggested links:")
    for link in suggest_links(demo):
        print(" ", link.source_id, "<->", link.target_id, link.score, link.status)