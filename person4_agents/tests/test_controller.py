from agents.controller import run_request


def test_steps_run_in_order():
    handlers = {"read": lambda c: "text", "summarize": lambda c: c["read"] + "!"}
    output = run_request("summarize this pdf", handlers)
    assert [s["agent"] for s in output["steps"]] == ["reader", "summarizer"]
    assert output["results"]["summarize"] == "text!"


def test_failure_stops_later_steps():
    output = run_request("summarize this pdf", {})
    assert [s["status"] for s in output["steps"]] == ["failed", "skipped"]


def test_unknown_request_does_nothing():
    assert run_request("hello", {})["steps"] == []