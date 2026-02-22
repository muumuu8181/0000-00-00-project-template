import asyncio
import time
from collections import deque
from dataclasses import dataclass
from typing import Dict, Deque
from .base import AbstractRateLimiter
from .models import SlidingWindowConfig


@dataclass
class _SlidingWindowState:
    timestamps: Deque[float]


class SlidingWindowRateLimiter(AbstractRateLimiter):
    """
    Rate limiter implementing the Sliding Window (Log) algorithm.
    """

    def __init__(self, config: SlidingWindowConfig):
        self.config = config
        self._states: Dict[str, _SlidingWindowState] = {}
        self._lock = asyncio.Lock()

    async def acquire(self, key: str) -> bool:
        """
        Attempt to acquire a request slot for the given key.
        """
        async with self._lock:
            now = time.monotonic()

            if key not in self._states:
                self._states[key] = _SlidingWindowState(timestamps=deque())

            state = self._states[key]

            # Remove expired timestamps
            # Efficiently remove from the left side (oldest first)
            while (
                state.timestamps
                and state.timestamps[0] <= now - self.config.window_seconds
            ):
                state.timestamps.popleft()

            # Check if limit is reached
            if len(state.timestamps) < self.config.limit:
                state.timestamps.append(now)
                return True

            return False
