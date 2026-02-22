import asyncio
import time
from dataclasses import dataclass
from typing import Dict
from .base import AbstractRateLimiter
from .models import TokenBucketConfig


@dataclass
class _TokenBucketState:
    tokens: float
    last_updated: float


class TokenBucketRateLimiter(AbstractRateLimiter):
    """
    Rate limiter implementing the Token Bucket algorithm.
    """

    def __init__(self, config: TokenBucketConfig):
        self.config = config
        self._states: Dict[str, _TokenBucketState] = {}
        self._lock = asyncio.Lock()

    async def acquire(self, key: str) -> bool:
        """
        Attempt to acquire a token for the given key.
        """
        async with self._lock:
            now = time.monotonic()

            if key not in self._states:
                self._states[key] = _TokenBucketState(
                    tokens=float(self.config.capacity), last_updated=now
                )

            state = self._states[key]

            # Refill tokens
            elapsed = now - state.last_updated
            new_tokens = elapsed * self.config.refill_rate
            state.tokens = min(float(self.config.capacity), state.tokens + new_tokens)
            state.last_updated = now

            # Consume token
            if state.tokens >= 1.0:
                state.tokens -= 1.0
                return True

            return False
