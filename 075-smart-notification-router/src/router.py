import appdaemon.plugins.hass.hassapi as hass  # type: ignore
from typing import Any, Dict, List, Optional

# Import our database module
try:
    from src.database import Database
except ImportError:
    # Fallback for AppDaemon runtime if not installed as a package
    from database import Database  # type: ignore


class SmartNotificationRouter(hass.Hass):
    """
    AppDaemon app to route notifications intelligently.
    """

    def initialize(self) -> None:
        """Initialize the app."""
        self.log("Initializing SmartNotificationRouter...")

        # Configuration
        self.db_path = self.args.get("db_path", "notifications.db")
        self.sleep_entity = self.args.get("sleep_entity", "input_boolean.sleep_mode")
        self.escalation_delay = int(self.args.get("escalation_delay", 300))
        self.backup_target = self.args.get("backup_target", "notify.notify")
        self.users = self.args.get("users", [])

        # Initialize Database
        self.db = Database(self.db_path)

        # State to track active escalations: {notification_id: handle}
        self.escalation_handles: Dict[str, Any] = {}

        # Listen for events
        self.listen_event(self.handle_notify, "SMART_NOTIFY")  # type: ignore
        self.listen_event(self.handle_ack, "SMART_NOTIFY_ACK")  # type: ignore

        self.log("SmartNotificationRouter initialized.")

    def handle_notify(self, event_name: str, data: Dict[str, Any], kwargs: Any) -> None:
        """
        Handle a notification request event.
        """
        message = data.get("message")
        if not message:
            self.log("Received notification event without message.", level="WARNING")
            return

        title = data.get("title", "Notification")
        priority = data.get("priority", "normal").lower()
        target_user_name = data.get("target_user")
        notification_id = data.get("notification_id")

        self.log(f"Processing notification: {title} - {message} (Priority: {priority})")

        # Determine targets
        targets = self._get_targets(target_user_name)

        if not targets:
            self.log("No valid targets found (everyone away?).", level="INFO")
            self.db.log_notification("NONE", message, priority, "SKIPPED_NO_TARGETS")
            return

        # Check sleep mode
        is_sleeping = self._is_sleeping()
        if is_sleeping and priority in ["low", "normal"]:
            self.log("Sleep mode active. Suppressing notification.", level="INFO")
            self.db.log_notification("ALL", message, priority, "SUPPRESSED_SLEEP")
            return

        # Send notifications
        for user in targets:
            self._send_notification(user, title, message, priority, notification_id)

        # Handle escalation for critical alerts
        if priority == "critical" and notification_id:
            self._schedule_escalation(notification_id, title, message)

    def handle_ack(self, event_name: str, data: Dict[str, Any], kwargs: Any) -> None:
        """Handle acknowledgement event to stop escalation."""
        notification_id = data.get("notification_id")
        if notification_id and notification_id in self.escalation_handles:
            self.log(
                f"Notification {notification_id} acknowledged. Cancelling escalation."
            )
            self.cancel_timer(self.escalation_handles[notification_id])
            del self.escalation_handles[notification_id]
            self.db.log_notification(
                "SYSTEM", f"Ack: {notification_id}", "info", "ACKNOWLEDGED"
            )

    def _get_targets(self, specific_user: Optional[str] = None) -> List[Dict[str, Any]]:
        """Return a list of user configs that should receive the notification."""
        active_targets = []
        for user in self.users:
            # If a specific user is requested, skip others
            if specific_user and user["name"] != specific_user:
                continue

            # Check presence
            tracker = user.get("tracker")
            if tracker:
                state = self.get_state(tracker)
                if state != "home":
                    self.log(f"User {user['name']} is not home ({state}). Skipping.")
                    continue

            active_targets.append(user)

        return active_targets

    def _is_sleeping(self) -> bool:
        """Check if sleep mode is active."""
        if not self.sleep_entity:
            return False
        state = self.get_state(self.sleep_entity)
        return state == "on"

    def _send_notification(
        self,
        user: Dict[str, Any],
        title: str,
        message: str,
        priority: str,
        notification_id: Optional[str],
    ) -> None:
        """Send the actual notification service call."""
        service = user.get("notify_service")
        if not service:
            self.log(f"No notify service configured for {user['name']}", level="ERROR")
            return

        # Prepare service data
        service_data: Dict[str, Any] = {"title": title, "message": message}

        # Add critical format for iOS/Android if priority is high/critical
        if priority in ["high", "critical"]:
            service_data["data"] = {
                "push": {"sound": {"name": "default", "critical": 1, "volume": 1.0}},
                "channel": "critical",
                "priority": "high",
                "ttl": 0,
            }
            # For Android (merging into the same data dict structure for simplicity)
            service_data["data"]["ttl"] = 0
            service_data["data"]["priority"] = "high"

        if notification_id:
            # Add actions for acknowledgement if ID exists
            if "data" not in service_data:
                service_data["data"] = {}

            # This is a simplified example of actionable notification
            service_data["data"]["actions"] = [
                {
                    "action": "SMART_ACK",
                    "title": "Acknowledge",
                    "authenticationRequired": True,
                }
            ]
            service_data["data"]["tag"] = notification_id

        # Extract domain and service name from "notify.mobile_app_x"
        if "." in service:
            domain, service_name = service.split(".", 1)
        else:
            domain, service_name = "notify", service

        # Using call_service with kwargs for dynamic arguments
        self.call_service(f"{domain}/{service_name}", **service_data)

        self.db.log_notification(user["name"], message, priority, "SENT")
        self.log(f"Sent notification to {user['name']}")

    def _schedule_escalation(
        self, notification_id: str, title: str, message: str
    ) -> None:
        """Schedule a backup notification."""
        self.log(
            f"Scheduling escalation for {notification_id} in {self.escalation_delay}s"
        )
        handle = self.run_in(
            self.escalate,
            self.escalation_delay,
            notification_id=notification_id,
            title=title,
            message=message,
        )
        self.escalation_handles[notification_id] = handle

    def escalate(self, kwargs: Any) -> None:
        """Callback function for escalation."""
        notification_id = kwargs.get("notification_id")
        title = kwargs.get("title")
        message = kwargs.get("message")

        self.log(f"Escalating notification: {notification_id}")

        # Remove from tracking since it fired
        if notification_id in self.escalation_handles:
            del self.escalation_handles[notification_id]

        # Send to backup target
        if "." in self.backup_target:
            domain, service_name = self.backup_target.split(".", 1)
        else:
            domain, service_name = "notify", self.backup_target

        self.call_service(
            f"{domain}/{service_name}",
            title=f"ESCALATED: {title}",
            message=message,
            data={"priority": "high"},
        )

        self.db.log_notification(
            "BACKUP", message, "critical", "ESCALATED", escalated=True
        )
