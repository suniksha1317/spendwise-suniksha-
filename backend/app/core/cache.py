
import time


class TTLCache:
    """
    A simple in-memory cache with time-based expiration.
    """

    def __init__(self, clock=time.monotonic):
        self.cache = {}
        self.hits = 0
        self.misses = 0
        self.clock = clock

    def set(self, key, value, ttl):
        """
        Store a value with a time-to-live in seconds.
        """

        if ttl <= 0:
            raise ValueError("TTL must be greater than zero")

        expires_at = self.clock() + ttl

        self.cache[key] = {
            "value": value,
            "expires_at": expires_at
        }

    def get(self, key):
        """
        Return a cached value if it exists and has not expired.
        """

        item = self.cache.get(key)

        if item is None:
            self.misses += 1
            return None

        if self.clock() >= item["expires_at"]:
            del self.cache[key]
            self.misses += 1
            return None

        self.hits += 1
        return item["value"]

    def delete(self, key):
        """
        Remove one entry from the cache.
        """

        return self.cache.pop(key, None) is not None

    def clear(self):
        """
        Remove all cached entries.
        Statistics are preserved.
        """

        self.cache.clear()

    @property
    def hit_ratio(self):
        """
        Return the cache hit ratio as a percentage.
        """

        total_requests = self.hits + self.misses

        if total_requests == 0:
            return 0.0

        return (self.hits / total_requests) * 100
