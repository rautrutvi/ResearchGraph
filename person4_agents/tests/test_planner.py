from agents.planner import make_plan


def kinds(request):
    return [step.kind for step in make_plan(request)]


def test_example_request_gives_four_steps_in_order():
    request = "Summarize this paper and compare it with the experiment"
    assert kinds(request) == ["read", "summarize", "experiment", "compare"]


def test_needed_step_is_added_with_a_reason():
    plan = make_plan("Summarize this paper")
    read_step = plan[0]
    assert read_step.kind == "read"
    assert "needed before 'summarize'" in read_step.reason


def test_link_request_adds_summarize_and_read():
    assert kinds("link similar papers") == ["read", "summarize", "link"]


def test_order_does_not_depend_on_wording():
    request = "compare results, then summarize the experiment"
    assert kinds(request) == ["read", "summarize", "experiment", "compare"]


def test_what_if_means_compare():
    assert kinds("what if we change the kernel") == ["compare"]


def test_unknown_request_gives_empty_plan():
    assert make_plan("hello there") == []