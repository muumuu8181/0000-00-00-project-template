import asyncio
import time
from dataclasses import dataclass
from typing import Dict
from .base import AbstractRateLimiter
from .models import FixedWindowConfig


@dataclass
class _FixedWindowState:
    count: int
    window_start: float


class FixedWindowRateLimiter(AbstractRateLimiter):
    """
    Rate limiter implementing the Fixed Window algorithm.
    """

    def __init__(self, config: FixedWindowConfig):
        self.config = config
        self._states: Dict[str, _FixedWindowState] = {}
        self._lock = asyncio.Lock()

    async def acquire(self, key: str) -> bool:
        """
        Attempt to acquire a request slot for the given key.
        """
        async with self._lock:
            now = time.monotonic()

            if key not in self._states:
                self._states[key] = _FixedWindowState(count=0, window_start=now)

            state = self._states[key]

            # Check if window expired
            if now >= state.window_start + self.config.window_seconds:
                state.count = 0
                state.window_start = now

            # Check if limit is reached
            if state.count < self.config.limit:
                state.count += 1
                return True

            return False
