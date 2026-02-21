import logging
from datetime import datetime
from typing import Any, Callable

from apscheduler.jobstores.base import JobLookupError
from apscheduler.schedulers.asyncio import AsyncIOScheduler

logger = logging.getLogger(__name__)


class SchedulerService:
    def __init__(self) -> None:
        self.scheduler = AsyncIOScheduler()

    def start(self) -> None:
        if not self.scheduler.running:
            self.scheduler.start()
            logger.info("Scheduler started.")

    def stop(self) -> None:
        self.scheduler.shutdown()

    def schedule_poll_end(
        self, poll_id: int, end_time: float, callback: Callable[..., Any]
    ) -> None:
        """
        Schedules the poll end callback.
        end_time is a unix timestamp (float).
        """
        run_date = datetime.fromtimestamp(end_time)
        try:
            self.scheduler.add_job(
                callback,
                "date",
                run_date=run_date,
                args=[poll_id],
                id=f"poll_{poll_id}",
                replace_existing=True,
            )
            logger.info(f"Scheduled end for poll {poll_id} at {run_date}")
        except Exception as e:
            logger.error(f"Failed to schedule poll {poll_id}: {e}")

    def cancel_poll_end(self, poll_id: int) -> None:
        try:
            self.scheduler.remove_job(f"poll_{poll_id}")
        except JobLookupError:
            pass
