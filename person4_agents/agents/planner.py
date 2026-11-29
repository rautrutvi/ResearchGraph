"""Planner: turns a user request into ordered steps.
Simple keyword rules, so it works offline."""
from pydantic import BaseModel

STEP_ORDER = ["read", "summarize", "cluster", "link", "experiment", "compare"]

# A word in the request that STARTS with one of these picks the step.
KEYWORDS = {
    "read": ["read", "pdf", "extract"],
    "summarize": ["summar", "claim"],
    "cluster": ["cluster", "group"],
    "link": ["link", "connect", "relat", "similar"],
    "experiment": ["experiment", "reproduc", "debug", "error"],
    "compare": ["compar", "whatif", "vary"],
}

# Steps that need another step's output first.
NEEDS = {
    "summarize": ["read"],
    "cluster": ["summarize"],
    "link": ["summarize"],
}


class PlanStep(BaseModel):
    kind: str
    reason: str


def make_plan(request):
    """Return the ordered list of PlanStep for a request (empty if unknown)."""
    text = request.lower().replace("what if", "whatif")
    words = [w.strip(".,!?;:") for w in text.split()]

    reasons = {}
    for kind, stems in KEYWORDS.items():
        if any(w.startswith(s) for w in words for s in stems):
            reasons[kind] = "you asked for this"

    # Add the steps that the asked steps need, until nothing new appears.
    changed = True
    while changed:
        changed = False
        for kind in list(reasons):
            for need in NEEDS.get(kind, []):
                if need not in reasons:
                    reasons[need] = f"needed before '{kind}'"
                    changed = True

    return [PlanStep(kind=k, reason=reasons[k]) for k in STEP_ORDER if k in reasons]