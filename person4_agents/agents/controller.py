"""Controller: asks the Planner for steps and runs them in order."""
from agents.planner import make_plan
from agents.registry import DEFAULT_KINDS

AGENT_FOR_KIND = {kind: name for name, kind in DEFAULT_KINDS.items()}


def run_request(request, handlers):
    """Run each planned step. handlers maps a kind to a function(context)."""
    context = {"request": request}
    report = []
    stopped = False

    for step in make_plan(request):
        entry = {
            "kind": step.kind,
            "agent": AGENT_FOR_KIND.get(step.kind),
            "reason": step.reason,
            "status": "skipped",
            "error": None,
        }
        report.append(entry)
        if stopped:
            continue
        try:
            context[step.kind] = handlers[step.kind](context)
            entry["status"] = "done"
        except Exception as error:
            entry["status"] = "failed"
            entry["error"] = repr(error)
            stopped = True

    return {"steps": report, "results": context}