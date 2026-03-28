from abc import ABC, abstractmethod
from datetime import datetime
from typing import Optional

from src.models import SleepData


class SleepProvider(ABC):
    @abstractmethod
    async def fetch_latest_sleep_data(self) -> Optional[SleepData]:
        pass


class MockSleepProvider(SleepProvider):
    def __init__(self, score: int = 70):
        self.score = score

    async def fetch_latest_sleep_data(self) -> Optional[SleepData]:
        # Return a deterministic mock object
        return SleepData(
            score=self.score,
            end_time=datetime.now(),
            deep_sleep_duration=3600,  # 1 hour
            rem_sleep_duration=5400,  # 1.5 hours
            light_sleep_duration=18000,  # 5 hours
        )
