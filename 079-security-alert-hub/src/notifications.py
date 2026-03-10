import os
import httpx
from src.models import DBEvent

PUSHOVER_USER_KEY = os.getenv("PUSHOVER_USER_KEY")
PUSHOVER_API_TOKEN = os.getenv("PUSHOVER_API_TOKEN")

async def send_pushover_notification(event: DBEvent):
    """
    Sends a push notification via Pushover if configured.
    """
    if not PUSHOVER_USER_KEY or not PUSHOVER_API_TOKEN:
        return

    message = f"{event.event_type.capitalize()} alert: {event.value} ({event.sensor_id}). Severity: {event.severity.upper()}"

    async with httpx.AsyncClient() as client:
        try:
            payload = {
                "token": PUSHOVER_API_TOKEN,
                "user": PUSHOVER_USER_KEY,
                "message": message,
                "title": "Security Alert Hub",
                "priority": 1 if event.severity in ["high", "critical"] else 0
            }
            await client.post("https://api.pushover.net/1/messages.json", data=payload)
        except Exception as e:
            print(f"Failed to send notification: {e}")
