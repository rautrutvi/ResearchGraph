from agents.debugger import precheck_args
from agents.memory import save_fix

BAD = "ERROR: invalid kernel 'banana'. Choose one of ['linear', 'poly', 'rbf', 'sigmoid']"
FIX = {"action": "set_arg", "arg": "--kernel", "value": "rbf", "explanation": "Reset"}


def test_bad_value_is_replaced():
    save_fix(BAD, FIX, "breast_cancer_svm")
    args, notes = precheck_args("breast_cancer_svm", ["--kernel", "banana"])
    assert args == ["--kernel", "rbf"]
    assert len(notes) == 1


def test_users_own_choice_is_kept():
    save_fix(BAD, FIX, "breast_cancer_svm")
    args, notes = precheck_args("breast_cancer_svm", ["--kernel", "linear"])
    assert args == ["--kernel", "linear"]
    assert notes == []


def test_empty_memory_changes_nothing():
    args, notes = precheck_args("breast_cancer_svm", ["--kernel", "banana"])
    assert args == ["--kernel", "banana"]
    assert notes == []


def test_other_experiment_is_not_affected():
    save_fix(BAD, FIX, "breast_cancer_svm")
    args, notes = precheck_args("other_experiment", ["--kernel", "banana"])
    assert args == ["--kernel", "banana"]