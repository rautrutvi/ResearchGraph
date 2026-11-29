"""Controller: asks the Planner for steps and runs them in order."""
from agents.planner import make_plan
from agents.registry import DEFAULT_KINDS, choose_agent, record_result

AGENT_FOR_KIND = {kind: name for name, kind in DEFAULT_KINDS.items()}


def run_request(request, handlers, use_registry=False, approved=False):
    """Run each planned step. handlers maps a kind to a function(context).

    use_registry=False (default): fixed agent per kind, no scores saved.
    use_registry=True: pick the best-scoring agent for each step and
    save its score after the step with registry.record_result.
    approved is a placeholder until the approval gate exists.
    """
    context = {"request": request}
    report = []
    stopped = False

    for step in make_plan(request):
        agent_name = AGENT_FOR_KIND.get(step.kind)
        if use_registry:
            best = choose_agent(step.kind)
            if best is not None:
                agent_name = best.name

        entry = {
            "kind": step.kind,
            "agent": agent_name,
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

        if use_registry and agent_name is not None:
            record_result(
                agent_name,
                finished=entry["status"] == "done",
                approved=approved,
                usefulness=0.0,
                retries=0,
            )

    return {"steps": report, "results": context}