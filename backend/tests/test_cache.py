
import pytest

from app.core.cache import TTLCache


@pytest.fixture
def clock():
    return [100.0]


@pytest.fixture
def cache(clock):
    return TTLCache(clock=lambda: clock[0])


def test_set_and_get_value(cache):
    cache.set("expense", 500, 60)

    assert cache.get("expense") == 500
    assert cache.hits == 1


def test_missing_key_returns_none(cache):
    assert cache.get("missing") is None
    assert cache.misses == 1


def test_expired_entry_returns_none(cache, clock):
    cache.set("summary", {"total": 5000}, 5)

    clock[0] = 106.0

    assert cache.get("summary") is None
    assert cache.misses == 1


def test_entry_is_valid_before_expiry(cache, clock):
    cache.set("summary", 5000, 5)

    clock[0] = 104.0

    assert cache.get("summary") == 5000
    assert cache.hits == 1


def test_delete_existing_key(cache):
    cache.set("expense", 500, 60)

    result = cache.delete("expense")

    assert result is True
    assert cache.get("expense") is None


def test_delete_missing_key(cache):
    assert cache.delete("missing") is False


def test_clear_cache_preserves_statistics(cache):
    cache.set("expense", 500, 60)
    assert cache.get("expense") == 500

    cache.clear()

    assert cache.cache == {}
    assert cache.hits == 1
    assert cache.get("expense") is None
    assert cache.misses == 1


def test_hit_ratio(cache):
    cache.set("expense", 500, 60)

    cache.get("expense")
    cache.get("expense")
    cache.get("missing")

    assert cache.hit_ratio == pytest.approx(66.6667, rel=1e-4)


def test_hit_ratio_with_no_requests(cache):
    assert cache.hit_ratio == 0.0


def test_zero_ttl_is_rejected(cache):
    with pytest.raises(ValueError):
        cache.set("expense", 500, 0)


def test_negative_ttl_is_rejected(cache):
    with pytest.raises(ValueError):
        cache.set("expense", 500, -10)

def test_set_replaces_existing_value(cache):
    cache.set("summary", 1000, 60)
    cache.set("summary", 2000, 60)

    assert cache.get("summary") == 2000