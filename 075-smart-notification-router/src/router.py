from datetime import datetime
from typing import Any

import appdaemon.plugins.hass.hassapi as hass

try:
    from database import Database
except ImportError:
    # Fallback for when running in some AppDaemon environments without package install
    from .database import Database


class NotificationRouter(hass.Hass):
    def initialize(self) -> None:
        self.db_path = self.args.get("database_path", "/conf/notifications.db")
        # Ensure strict type check compliance by casting or assuming
        self.db = Database(str(self.db_path))
        self.db.create_table()

        self.listen_event(self.handle_event, "SMART_NOTIFICATION")  # type: ignore
        self.log("Notification Router Initialized")

    def handle_event(
        self, event_name: str, data: dict[str, Any], kwargs: dict[str, Any]
    ) -> None:
        self.route_notification(data)

    def _check_sleep(self) -> bool:
        sleep_entity = self.args.get("sleep_entity")
        if sleep_entity:
            state = self.get_state(sleep_entity)
            if state == "on":
                return True
        return False

    def _check_presence(self) -> bool:
        presence_entity = self.args.get("presence_entity")
        if presence_entity:
            state = self.get_state(presence_entity)
            if state != "home":
                return False
        return True

    def route_notification(self, data: dict[str, Any]) -> None:
        message = data.get("message", "")
        priority = data.get("priority", "normal")
        title = data.get("title", "Home Assistant")

        if not message:
            self.log("No message provided", level="WARNING")
            return

        is_sleeping = self._check_sleep()
        is_home = self._check_presence()

        # Logic
        should_send = False
        target_service = self.args.get("notify_service")

        if priority == "critical":
            should_send = True
            # Escalation: If away, use backup
            if not is_home:
                backup = self.args.get("backup_notify_service")
                if backup:
                    target_service = backup
                    self.log("Escalating critical notification to backup service")

        elif priority == "normal":
            if not is_sleeping:
                should_send = True
            else:
                self.log("Suppressing normal notification due to sleep mode")

        elif priority == "low":
            self.log("Logging low priority notification (no push)")
            should_send = False

        timestamp = datetime.now().isoformat()
        status = "sent" if should_send else "suppressed"

        # Log to DB
        self.db.log_notification(timestamp, str(priority), str(message), status)

        if should_send and target_service:
            # Ensure target_service is a string
            service_str = str(target_service)
            # AppDaemon expects "domain/service" usually, but "domain.service" works too
            # We will replace . with / to be safe as per standard AD convention.
            service_call = service_str.replace(".", "/")
            self.call_service(service_call, message=message, title=title)
            self.log(f"Sent notification: {message}")
