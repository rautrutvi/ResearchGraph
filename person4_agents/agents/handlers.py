"""Connects the Controller's step kinds to the real agents."""
from agents.clusterer import cluster_papers
from agents.comparer import run_what_if
from agents.debugger import run_with_debugging
from agents.linker import suggest_links
from agents.reader import read_paper
from agents.summarizer import summarize_paper


def make_handlers(pdf_path, papers=None, experiment_dir=None, changes=None):
    """Return the functions the Controller runs.

    papers: list of PaperInput (id and text) to group and link.
    experiment_dir: folder of the experiment to run.
    changes: what-if settings to try when comparing.
    """
    papers = papers or []

    def experiment(context):
        if experiment_dir is None:
            raise ValueError("no experiment folder given")
        run = run_with_debugging(experiment_dir)
        if run.result.status != "success":
            raise RuntimeError(f"experiment {run.result.status}: {run.result.message}")
        return run

    def compare(context):
        if experiment_dir is None or not changes:
            raise ValueError("compare needs an experiment folder and changes")
        result = run_what_if(experiment_dir, changes)
        if result.status != "success":
            raise RuntimeError(f"comparison {result.status}: {result.message}")
        return result

    return {
        "read": lambda context: read_paper(pdf_path),
        "summarize": lambda context: summarize_paper(context["read"]),
        "cluster": lambda context: cluster_papers(papers),
        "link": lambda context: suggest_links(papers),
        "experiment": experiment,
        "compare": compare,
    }