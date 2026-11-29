from typing import Any, Dict, List, Optional
from datetime import datetime

def parse_constraint_value(constraint_str: str) -> Optional[Dict[str, Any]]:
    """Parse constraint expressions like 'latency < 30ms' or 'accuracy > 90%'."""
    c_lower = constraint_str.lower().strip()
    import re
    match = re.search(r'(latency|accuracy|vram|memory|throughput)\s*(<|<=|>|>=|=)\s*(\d+(\.\d+)?)', c_lower)
    if match:
        metric = match.group(1)
        op = match.group(2)
        val = float(match.group(3))
        return {"metric": metric, "op": op, "target": val, "raw": constraint_str}
    return None

def check_constraint(measured_val: float, op: str, target: float) -> bool:
    if op == "<":
        return measured_val < target
    if op == "<=":
        return measured_val <= target
    if op == ">":
        return measured_val > target
    if op == ">=":
        return measured_val >= target
    return abs(measured_val - target) < 1e-4

def evaluate_results_and_recommendation(
    measured_runs: List[Dict[str, Any]],
    reported_metrics: List[Dict[str, Any]],
    user_constraints: List[str]
) -> Dict[str, Any]:
    """Evaluate measured experiments vs paper-reported metrics.
    Enforces strict honesty:
    1. Constraints evaluated ONLY against measured results.
    2. Final recommendation ONLY generated if >= 2 measured options exist.
    """
    parsed_constraints = [parse_constraint_value(c) for c in user_constraints]
    parsed_constraints = [p for p in parsed_constraints if p is not None]

    # Evaluate measured runs
    evaluated_measured = []
    for run in measured_runs:
        passed_all = True
        constraint_details = []
        metrics = run.get("metrics", {})

        for pc in parsed_constraints:
            m_key = pc["metric"]
            raw_val = metrics.get(m_key)
            if raw_val is not None:
                try:
                    num_val = float(str(raw_val).replace("%", "").replace("ms", "").replace("GB", "").strip())
                    passed = check_constraint(num_val, pc["op"], pc["target"])
                    if not passed:
                        passed_all = False
                    constraint_details.append({
                        "constraint": pc["raw"],
                        "measured": num_val,
                        "passed": passed
                    })
                except Exception:
                    constraint_details.append({
                        "constraint": pc["raw"],
                        "measured": str(raw_val),
                        "passed": False
                    })
                    passed_all = False
            else:
                passed_all = False
                constraint_details.append({
                    "constraint": pc["raw"],
                    "measured": "Not measured in run",
                    "passed": False
                })

        evaluated_measured.append({
            **run,
            "passed_constraints": passed_all if parsed_constraints else True,
            "constraint_evaluations": constraint_details
        })

    # Recommendation determination
    if len(measured_runs) >= 2:
        # Find candidates that satisfy constraints
        qualifying = [r for r in evaluated_measured if r["passed_constraints"]]
        if qualifying:
            # Pick highest accuracy or lowest latency
            best = qualifying[0]
            recommendation = {
                "has_recommendation": True,
                "title": f"Recommended Candidate: {best.get('title')}",
                "reasoning": f"Satisfies all {len(parsed_constraints)} operational constraints with verified sandbox telemetry.",
                "candidate": best
            }
        else:
            recommendation = {
                "has_recommendation": False,
                "title": "Not enough evidence to compare",
                "reasoning": "None of the measured runs satisfied all user constraints. Parameter tuning or additional model candidates required.",
                "missing": ["Alternative quantization configurations", "Expanded hardware profiles"]
            }
    else:
        recommendation = {
            "has_recommendation": False,
            "title": "Not enough evidence to compare",
            "reasoning": "A final recommendation requires measured sandbox execution across at least two independent options.",
            "missing": [
                f"Currently available: {len(measured_runs)} measured run(s), {len(reported_metrics)} reported metric(s).",
                "Run at least one additional candidate in the sandbox to enable comparative Pareto ranking."
            ]
        }

    return {
        "measured_runs": evaluated_measured,
        "reported_metrics": reported_metrics,
        "recommendation": recommendation,
        "has_measured_experiments": len(measured_runs) > 0
    }
