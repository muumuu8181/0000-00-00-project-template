"""API Client for Sleep Quality Tracker."""

import asyncio
import random
from typing import Any

import aiohttp


class SleepDataAPI:
    """API Client to fetch sleep data."""

    def __init__(self, session: aiohttp.ClientSession, api_key: str) -> None:
        """Initialize the API client."""
        self._session = session
        self._api_key = api_key

    async def get_sleep_data(self) -> dict[str, Any]:
        """Fetch sleep data from the (simulated) API.

        In a real scenario, this would make an HTTP request using self._session.
        """
        # Simulate network latency
        await asyncio.sleep(0.1)

        # Simulate a successful API response
        # Using a deterministic pseudo-random approach could be useful for some tests,
        # but for now we just return random data to simulate real world variance.
        # Tests should mock this method.
        return {
            "score": random.randint(40, 95),
            "date": "2024-05-20",
            "deep_sleep_minutes": random.randint(30, 150),
            "rem_sleep_minutes": random.randint(60, 120),
        }
