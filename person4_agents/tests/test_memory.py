from agents import memory
from agents.memory import (find_fix, list_fixes, make_signature, mark_fix_used,
                           save_fix)

ERROR_A = "ERROR: invalid kernel 'banana'. Choose one of ['linear', 'rbf']"
ERROR_B = "ERROR: invalid kernel 'apple'. Choose one of ['linear', 'rbf']"
FIX = {"action": "set_arg", "arg": "--kernel", "value": "rbf"}


def test_signature_ignores_quoted_values():
    assert make_signature(ERROR_A) == make_signature(ERROR_B)


def test_different_errors_have_different_signatures():
    assert make_signature(ERROR_A) != make_signature("ModuleNotFoundError: No module named 'xyz'")


def test_find_fix_returns_none_when_empty():
    assert find_fix(ERROR_A, "exp1") is None


def test_save_then_find_similar_error():
    save_fix(ERROR_A, FIX, "exp1")
    found = find_fix(ERROR_B, "exp1")
    assert found is not None
    assert found["fix"] == FIX


def test_saving_twice_updates_not_duplicates():
    save_fix(ERROR_A, FIX, "exp1")
    save_fix(ERROR_B, {"action": "set_arg", "arg": "--kernel", "value": "linear"}, "exp1")
    assert len(list_fixes("exp1")) == 1
    assert find_fix(ERROR_A, "exp1")["fix"]["value"] == "linear"


def test_mark_fix_used_counts():
    save_fix(ERROR_A, FIX, "exp1")
    mark_fix_used(ERROR_A, "exp1")
    mark_fix_used(ERROR_B, "exp1")
    assert find_fix(ERROR_A, "exp1")["times_used"] == 2


def test_corrupt_memory_file_is_ignored():
    memory.MEMORY_FILE.parent.mkdir(parents=True, exist_ok=True)
    memory.MEMORY_FILE.write_text("{not valid json")
    assert find_fix(ERROR_A, "exp1") is None
    assert list_fixes() == []


def test_fix_is_per_experiment():
    save_fix(ERROR_A, FIX, "exp1")
    assert find_fix(ERROR_A, "exp2") is None
    assert len(list_fixes("exp1")) == 1
    assert list_fixes("exp2") == []