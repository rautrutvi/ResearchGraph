from types import SimpleNamespace

from agents import handlers
from agents.controller import run_request


def test_paper_goes_from_reader_to_summarizer(monkeypatch):
    monkeypatch.setattr(handlers, "read_paper", lambda path: "text of " + path)
    monkeypatch.setattr(handlers, "summarize_paper", lambda paper: "summary of " + paper)

    output = run_request("summarize this pdf", handlers.make_handlers("a.pdf"))

    assert [s["status"] for s in output["steps"]] == ["done", "done"]
    assert output["results"]["summarize"] == "summary of text of a.pdf"


def test_cluster_and_link_get_the_paper_list(monkeypatch):
    monkeypatch.setattr(handlers, "read_paper", lambda path: "text")
    monkeypatch.setattr(handlers, "summarize_paper", lambda paper: "summary")
    monkeypatch.setattr(handlers, "cluster_papers", lambda papers: len(papers))
    monkeypatch.setattr(handlers, "suggest_links", lambda papers: papers)

    ready = handlers.make_handlers("a.pdf", ["p1", "p2"])
    output = run_request("cluster and link these papers", ready)

    assert [s["status"] for s in output["steps"]] == ["done"] * 4
    assert output["results"]["cluster"] == 2
    assert output["results"]["link"] == ["p1", "p2"]


def fake_run(status):
    result = SimpleNamespace(status=status, message="fake")
    return SimpleNamespace(result=result)


def test_successful_experiment_and_compare(monkeypatch):
    monkeypatch.setattr(handlers, "run_with_debugging", lambda folder: fake_run("success"))
    monkeypatch.setattr(
        handlers, "run_what_if",
        lambda folder, changes: SimpleNamespace(status="success", message=""),
    )

    ready = handlers.make_handlers("a.pdf", experiment_dir="exp", changes={"--C": 10})
    output = run_request("reproduce the experiment and compare", ready)

    assert [s["status"] for s in output["steps"]] == ["done", "done"]


def test_failed_experiment_is_not_shown_as_done(monkeypatch):
    monkeypatch.setattr(handlers, "run_with_debugging", lambda folder: fake_run("timeout"))

    ready = handlers.make_handlers("a.pdf", experiment_dir="exp", changes={"--C": 10})
    output = run_request("reproduce the experiment and compare", ready)

    assert [s["status"] for s in output["steps"]] == ["failed", "skipped"]


def test_failed_comparison_is_not_shown_as_done(monkeypatch):
    monkeypatch.setattr(
        handlers, "run_what_if",
        lambda folder, changes: SimpleNamespace(status="error", message="fake"),
    )

    ready = handlers.make_handlers("a.pdf", experiment_dir="exp", changes={"--C": 10})
    output = run_request("compare these", ready)

    assert [s["status"] for s in output["steps"]] == ["failed"]