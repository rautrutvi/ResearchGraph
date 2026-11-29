from collections import Counter
from typing import Any, Dict, List, Tuple
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

def cluster_and_link(nodes: List[Dict[str, Any]]) -> Dict[str, Any]:
    """Cluster sources into semantic groups and generate evidence-backed suggested links.
    Rule: With fewer than 2 sources, do not create groups or links.
    """
    if len(nodes) < 2:
        return {
            "groups": [],
            "suggested_links": [],
            "message": "Fewer than 2 sources present. No groups or links created."
        }

    # Extract corpus text for each node (title + summary + tags)
    corpus = []
    for n in nodes:
        title = n.get("title", "")
        summary = n.get("summary", "") or n.get("preview", "") or ""
        tags = " ".join(n.get("tags", []))
        methods = " ".join(n.get("methods", []))
        corpus.append(f"{title} {summary} {tags} {methods}".strip())

    # TF-IDF Feature Matrix
    vectorizer = TfidfVectorizer(stop_words='english', max_features=500)
    tfidf_matrix = vectorizer.fit_transform(corpus)
    sim_matrix = cosine_similarity(tfidf_matrix)

    # 1. Evidence-Backed Link Generation
    suggested_links: List[Dict[str, Any]] = []
    n_count = len(nodes)

    for i in range(n_count):
        for j in range(i + 1, n_count):
            node_a = nodes[i]
            node_b = nodes[j]
            sim = float(sim_matrix[i, j])

            evidence = []
            rel_kind = "related"

            # Check if paper mentions the dataset or code repo
            datasets_a = [d.lower() for d in node_a.get("datasets_mentioned", [])]
            methods_a = [m.lower() for m in node_a.get("methods", [])]
            title_b_lower = node_b.get("title", "").lower()

            if node_b.get("type") == "dataset" and any(d in title_b_lower for d in datasets_a):
                evidence.append(f"Paper '{node_a.get('title')}' explicitly cites dataset '{node_b.get('title')}'")
                rel_kind = "evaluates_on"
            elif node_b.get("type") == "code" and any(m in title_b_lower for m in methods_a):
                evidence.append(f"Paper '{node_a.get('title')}' references implementation repository '{node_b.get('title')}'")
                rel_kind = "implements"
            elif sim >= 0.22:
                # Top overlapping words
                words_a = set(corpus[i].lower().split())
                words_b = set(corpus[j].lower().split())
                overlap = list(words_a.intersection(words_b) - {'the', 'and', 'for', 'with', 'from', 'paper', 'model', 'results'})[:3]
                overlap_str = ", ".join(overlap) if overlap else "methods & goals"
                evidence.append(f"Semantic similarity {sim:.2f} on {overlap_str}")
                rel_kind = "semantic_similarity"

            if evidence:
                suggested_links.append({
                    "from_node_id": node_a.get("id"),
                    "to_node_id": node_b.get("id"),
                    "from_title": node_a.get("title"),
                    "to_title": node_b.get("title"),
                    "kind": rel_kind,
                    "status": "suggested",
                    "similarity": round(sim, 3),
                    "evidence": " • ".join(evidence)
                })

    # 2. Semantic Grouping (Adaptive Cluster Count)
    # Target groups: 1 if very few, 2-4 if more sources
    num_clusters = min(max(2, n_count // 3), 4)
    # Simple threshold-based agglomeration
    assigned_groups: Dict[int, List[Dict[str, Any]]] = {}
    visited = set()
    group_idx = 1

    for i in range(n_count):
        if i in visited:
            continue
        group_members = [nodes[i]]
        visited.add(i)
        for j in range(i + 1, n_count):
            if j not in visited and sim_matrix[i, j] >= 0.18:
                group_members.append(nodes[j])
                visited.add(j)
        assigned_groups[group_idx] = group_members
        group_idx += 1

    groups_out = []
    for g_id, members in assigned_groups.items():
        all_tags = []
        for m in members:
            all_tags.extend(m.get("tags", []))
            all_tags.extend(m.get("methods", []))
        common_tags = [tag for tag, count in Counter(all_tags).most_common(2)]
        group_name = " & ".join(common_tags) if common_tags else f"Theme {g_id}: {members[0].get('title')[:30]}"
        group_name = f"Cluster: {group_name}"

        groups_out.append({
            "group_id": g_id,
            "name": group_name,
            "member_node_ids": [m.get("id") for m in members],
            "member_titles": [m.get("title") for m in members]
        })

    return {
        "groups": groups_out,
        "suggested_links": suggested_links,
        "total_sources": n_count
    }
