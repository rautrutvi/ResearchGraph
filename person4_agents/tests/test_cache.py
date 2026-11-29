from agents.cache import cache_get, cache_set, make_key


def test_same_input_gives_same_key():
    assert make_key("a", "b") == make_key("a", "b")


def test_different_input_gives_different_key():
    assert make_key("a", "b") != make_key("a", "c")


def test_missing_key_returns_none():
    assert cache_get("demo", "does_not_exist") is None


def test_save_then_load():
    cache_set("demo", "k1", {"x": 1})
    assert cache_get("demo", "k1") == {"x": 1}