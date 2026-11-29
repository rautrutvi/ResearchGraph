"""Clusterer agent: groups similar papers using KMeans on embeddings."""
from pydantic import BaseModel
from sklearn.cluster import KMeans

from agents.embedder import embed_texts


class PaperInput(BaseModel):
    id: str
    text: str


class Cluster(BaseModel):
    cluster_id: int
    paper_ids: list[str]


def choose_k(num_papers: int) -> int:
    """Pick a sensible number of groups for a small collection."""
    return max(1, min(3, num_papers // 2))


def cluster_papers(papers: list[PaperInput], k: int | None = None) -> list[Cluster]:
    """Main function Person 2 will call."""
    if not papers:
        return []
    if k is None:
        k = choose_k(len(papers))
    k = max(1, min(k, len(papers)))
    if k == 1:
        return [Cluster(cluster_id=0, paper_ids=[p.id for p in papers])]

    vectors = embed_texts([p.text for p in papers])
    labels = KMeans(n_clusters=k, n_init=10, random_state=42).fit_predict(vectors)

    groups = {}
    for paper, label in zip(papers, labels):
        groups.setdefault(int(label), []).append(paper.id)
    return [Cluster(cluster_id=c, paper_ids=ids) for c, ids in sorted(groups.items())]


if __name__ == "__main__":
    demo = [
        PaperInput(id="svm1", text="Support vector machines classify breast cancer tumors."),
        PaperInput(id="svm2", text="SVM models detect malignant tumors from cell measurements."),
        PaperInput(id="cook1", text="A recipe for baking sourdough bread with flour and water."),
        PaperInput(id="cook2", text="How to bake bread: mixing dough and proofing it."),
    ]
    for cluster in cluster_papers(demo, k=2):
        print(cluster.cluster_id, cluster.paper_ids)