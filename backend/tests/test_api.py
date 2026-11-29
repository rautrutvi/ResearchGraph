def test_health_and_seeded_graph(client):
    health = client.get("/health")
    assert health.status_code == 200
    assert health.json() == {"status": "ok", "database_dialect": "sqlite"}

    workspaces = client.get("/api/workspaces")
    assert workspaces.status_code == 200
    ws_list = workspaces.json()
    assert len(ws_list) == 1
    assert ws_list[0]["name"] == "AI Research Project"

    graph = client.get(f"/api/workspaces/{ws_list[0]['id']}/graph")
    assert graph.status_code == 200
    data = graph.json()
    assert len(data["groups"]) == 3
    assert len(data["nodes"]) == 6
    assert len(data["edges"]) == 4
    first_node = data["nodes"][0]
    assert first_node["metadata"] == {"authors": "Demo Author", "year": 2025}
    assert set(first_node["tags"]) == {"AI", "Research", "Machine Learning"}
    assert len(first_node["notes"]) == 2


def test_workspace_and_group_crud_and_cascades(client):
    ws_resp = client.post("/api/workspaces", json={"name": "New Lab"})
    assert ws_resp.status_code == 201
    ws_id = ws_resp.json()["id"]

    ws_patch = client.patch(f"/api/workspaces/{ws_id}", json={"name": "Renamed Lab"})
    assert ws_patch.status_code == 200
    assert ws_patch.json()["name"] == "Renamed Lab"

    grp_resp = client.post(
        "/api/groups",
        json={"workspace_id": ws_id, "name": "NLP", "color": "purple"},
    )
    assert grp_resp.status_code == 201
    grp_id = grp_resp.json()["id"]

    node_resp = client.post(
        "/api/nodes",
        json={
            "workspace_id": ws_id,
            "type": "paper",
            "title": "Transformer Study",
            "group_id": grp_id,
            "tags": ["NLP", "Transformers"],
        },
    )
    assert node_resp.status_code == 201
    node_id = node_resp.json()["id"]

    # Deleting group sets node.group_id to NULL rather than deleting the node
    del_grp = client.delete(f"/api/groups/{grp_id}")
    assert del_grp.status_code == 204
    node_after = client.get(f"/api/nodes/{node_id}")
    assert node_after.status_code == 200
    assert node_after.json()["group_id"] is None

    # Deleting workspace cascades to its nodes
    del_ws = client.delete(f"/api/workspaces/{ws_id}")
    assert del_ws.status_code == 204
    assert client.get(f"/api/nodes/{node_id}").status_code == 404


def test_nodes_edges_positions_and_search_sync(client):
    ws_id = client.get("/api/workspaces").json()[0]["id"]

    n1 = client.post(
        "/api/nodes",
        json={
            "workspace_id": ws_id,
            "type": "paper",
            "title": "Graph Attention Networks",
            "preview": "Attention over graph nodes",
            "metadata": {"venue": "ICLR"},
            "x": 10,
            "y": 20,
            "tags": ["GNN"],
        },
    ).json()
    n2 = client.post(
        "/api/nodes",
        json={
            "workspace_id": ws_id,
            "type": "code",
            "title": "GAT Baseline Script",
            "x": 30,
            "y": 40,
        },
    ).json()

    # Batch position update
    pos_resp = client.patch(
        "/api/nodes/positions",
        json={"positions": [{"id": n1["id"], "x": 111.5, "y": 222.5}]},
    )
    assert pos_resp.status_code == 200
    assert pos_resp.json()[0]["x"] == 111.5

    # Edge creation & status update
    edge = client.post(
        "/api/edges",
        json={
            "workspace_id": ws_id,
            "from_node": n1["id"],
            "to_node": n2["id"],
            "kind": "implements",
        },
    )
    assert edge.status_code == 201
    edge_id = edge.json()["id"]
    assert edge.json()["status"] == "suggested"

    edge_patch = client.patch(f"/api/edges/{edge_id}", json={"status": "accepted"})
    assert edge_patch.status_code == 200
    assert edge_patch.json()["status"] == "accepted"

    # Add tag and note and verify search sync
    tag_resp = client.post("/api/tags", json={"node_id": n2["id"], "tag": "PyTorch"})
    assert tag_resp.status_code == 201
    assert (
        client.post(
            "/api/tags", json={"node_id": n2["id"], "tag": "PyTorch"}
        ).status_code
        == 409
    )

    note_resp = client.post(
        "/api/notes",
        json={"node_id": n2["id"], "kind": "highlight", "text": "Achieves 92% accuracy"},
    )
    assert note_resp.status_code == 201
    note_id = note_resp.json()["id"]

    search_by_tag = client.get(
        "/api/nodes/search", params={"workspace_id": ws_id, "q": "PyTorch"}
    )
    assert search_by_tag.status_code == 200
    assert [r["node_id"] for r in search_by_tag.json()] == [n2["id"]]

    search_by_note = client.get(
        "/api/nodes/search", params={"workspace_id": ws_id, "q": "92%"}
    )
    assert search_by_note.status_code == 200
    assert [r["node_id"] for r in search_by_note.json()] == [n2["id"]]

    # Update note and check search updates
    client.patch(f"/api/notes/{note_id}", json={"text": "Achieves 95% F1"})
    assert (
        client.get(
            "/api/nodes/search", params={"workspace_id": ws_id, "q": "92%"}
        ).json()
        == []
    )
    assert [
        r["node_id"]
        for r in client.get(
            "/api/nodes/search", params={"workspace_id": ws_id, "q": "95%"}
        ).json()
    ] == [n2["id"]]

    # Delete tag and note
    assert client.delete(f"/api/tags/{n2['id']}/PyTorch").status_code == 204
    assert client.delete(f"/api/notes/{note_id}").status_code == 204


def test_agents_memory_and_events(client):
    ws_id = client.get("/api/workspaces").json()[0]["id"]

    run = client.post(
        "/api/agent-runs",
        json={
            "workspace_id": ws_id,
            "agent_name": "Linker",
            "task_type": "link_nodes",
            "action": "Suggest edge between paper and dataset",
            "reason": "Shared keywords",
        },
    )
    assert run.status_code == 201
    run_id = run.json()["id"]
    assert run.json()["finished_at"] is None

    run_done = client.patch(
        f"/api/agent-runs/{run_id}",
        json={"status": "done", "result": "Added 1 edge", "rating": 5},
    )
    assert run_done.status_code == 200
    assert run_done.json()["finished_at"] is not None
    assert run_done.json()["rating"] == 5

    score = client.put(
        "/api/agent-scores/Linker/link_nodes",
        json={"score": 0.78, "runs_count": 1, "why": "Rated 5/5 by user"},
    )
    assert score.status_code == 200
    assert score.json()["score"] == 0.78

    history = client.get(
        "/api/score-history",
        params={"agent_name": "Linker", "task_type": "link_nodes"},
    )
    assert history.status_code == 200
    assert len(history.json()) == 1

    mem = client.post(
        "/api/memory",
        json={
            "workspace_id": ws_id,
            "experiment_node_id": 5,
            "outcome": "success",
            "summary": "Batch size 32 stabilized training.",
            "agent_name": "Experiment Runner",
        },
    )
    assert mem.status_code == 201

    events_before = client.get("/api/events", params={"workspace_id": ws_id}).json()
    last_id = events_before[-1]["id"]

    ev = client.post(
        "/api/events",
        json={
            "workspace_id": ws_id,
            "kind": "edge_accepted",
            "payload": {"edge_id": 1},
        },
    )
    assert ev.status_code == 201
    assert ev.json()["payload"] == {"edge_id": 1}

    new_events = client.get(
        "/api/events", params={"workspace_id": ws_id, "after_id": last_id}
    ).json()
    assert len(new_events) == 1
    assert new_events[0]["kind"] == "edge_accepted"
