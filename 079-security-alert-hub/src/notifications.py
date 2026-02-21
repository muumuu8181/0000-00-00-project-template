import logging

from src.models import Alert

logger = logging.getLogger(__name__)


class NotificationService:
    def send_notification(self, alert: Alert) -> None:
        """
        Send a notification for the given alert.
        In a real application, this would send an email, push notification, or SMS.
        """
        logger.info(
            f"Sending notification for alert: {alert.message} ({alert.severity.value})"
        )
        # Placeholder for external notification logic
        # requests.post("https://api.pushover.net/1/messages.json", data={...})
