import os
from datetime import timedelta

from src.database import AlertRepository
from src.models import Alert


class DeduplicationService:
    def __init__(self, repository: AlertRepository):
        self.repository = repository
        self.window_seconds = int(os.getenv("DEDUPLICATION_WINDOW", 60))

    def is_duplicate(self, alert: Alert) -> bool:
        """
        Check if an alert is a duplicate of a recent alert.
        Returns True if a similar alert exists within the deduplication window.
        """
        latest_alert = self.repository.get_latest_alert(alert.source, alert.alert_type)
        if not latest_alert:
            return False

        time_diff = alert.timestamp - latest_alert.timestamp
        return time_diff < timedelta(seconds=self.window_seconds)

    def process_alert(self, alert: Alert) -> bool:
        """
        Processes an alert: checks for duplicates, and saves if unique.
        Returns True if alert was saved, False if it was a duplicate.
        """
        if self.is_duplicate(alert):
            return False

        self.repository.add_alert(alert)
        return True
