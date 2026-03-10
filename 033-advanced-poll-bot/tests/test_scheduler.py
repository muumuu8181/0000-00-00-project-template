import asyncio
import time

import pytest

from src.scheduler import SchedulerService


@pytest.mark.asyncio
async def test_scheduler():
    scheduler = SchedulerService()
    scheduler.start()

    flag = asyncio.Event()

    async def callback(poll_id):
        assert poll_id == 123
        flag.set()

    # Schedule for 0.1 seconds in future
    future_time = time.time() + 0.1
    scheduler.schedule_poll_end(123, future_time, callback)

    try:
        await asyncio.wait_for(flag.wait(), timeout=1.0)
    finally:
        scheduler.stop()
