import os
import sqlite3
import sys
from unittest.mock import MagicMock

# Ensure src is in path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../src")))

from router import NotificationRouter  # noqa: E402


def test_route_notification_normal_home(
    router: NotificationRouter, mock_hass_methods: MagicMock
) -> None:
    # Setup: Not sleeping ("off"), At Home ("home")
    def side_effect(entity: str) -> str:
        if "sleep" in entity:
            return "off"
        if "tracker" in entity:
            return "home"
        return "unknown"

    mock_hass_methods.get_state.side_effect = side_effect

    data = {"message": "Hello World", "priority": "normal"}
    router.route_notification(data)

    # Verify sent
    mock_hass_methods.call_service.assert_called_with(
        "notify/mobile_app", message="Hello World", title="Home Assistant"
    )

    # Verify DB logging
    with sqlite3.connect(router.db_path) as conn:
        cursor = conn.cursor()
        cursor.execute(
            "SELECT message, status FROM notifications ORDER BY id DESC LIMIT 1"
        )
        row = cursor.fetchone()
        assert row == ("Hello World", "sent")


def test_route_notification_sleep_suppression(
    router: NotificationRouter, mock_hass_methods: MagicMock
) -> None:
    # Setup: Sleeping ("on")
    def side_effect(entity: str) -> str:
        if "sleep" in entity:
            return "on"
        if "tracker" in entity:
            return "home"
        return "unknown"

    mock_hass_methods.get_state.side_effect = side_effect

    data = {"message": "Wake up", "priority": "normal"}
    router.route_notification(data)

    # Verify NOT sent
    mock_hass_methods.call_service.assert_not_called()

    # Verify DB status suppressed
    with sqlite3.connect(router.db_path) as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT status FROM notifications WHERE message='Wake up'")
        row = cursor.fetchone()
        assert row == ("suppressed",)


def test_route_notification_critical_override(
    router: NotificationRouter, mock_hass_methods: MagicMock
) -> None:
    # Setup: Sleeping ("on")
    def side_effect(entity: str) -> str:
        if "sleep" in entity:
            return "on"
        if "tracker" in entity:
            return "home"
        return "unknown"

    mock_hass_methods.get_state.side_effect = side_effect

    data = {"message": "Fire!", "priority": "critical"}
    router.route_notification(data)

    # Verify sent despite sleep
    mock_hass_methods.call_service.assert_called_with(
        "notify/mobile_app", message="Fire!", title="Home Assistant"
    )

    # Verify DB status sent
    with sqlite3.connect(router.db_path) as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT status FROM notifications WHERE message='Fire!'")
        row = cursor.fetchone()
        assert row == ("sent",)


def test_escalation_away(
    router: NotificationRouter, mock_hass_methods: MagicMock
) -> None:
    # Setup: Away ("not_home")
    def side_effect(entity: str) -> str:
        if "sleep" in entity:
            return "off"
        if "tracker" in entity:
            return "not_home"
        return "unknown"

    mock_hass_methods.get_state.side_effect = side_effect

    data = {"message": "Intruder!", "priority": "critical"}
    router.route_notification(data)

    # Verify sent to backup
    mock_hass_methods.call_service.assert_called_with(
        "notify/backup", message="Intruder!", title="Home Assistant"
    )


def test_low_priority_logging(
    router: NotificationRouter, mock_hass_methods: MagicMock
) -> None:
    mock_hass_methods.get_state.return_value = "off"

    data = {"message": "FYI", "priority": "low"}
    router.route_notification(data)

    # Verify NOT sent
    mock_hass_methods.call_service.assert_not_called()

    # Verify DB status suppressed
    with sqlite3.connect(router.db_path) as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT status FROM notifications WHERE message='FYI'")
        row = cursor.fetchone()
        assert row == ("suppressed",)
