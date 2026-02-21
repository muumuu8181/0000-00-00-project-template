import os
import sys
from typing import Any
from unittest.mock import MagicMock

import pytest

# Add src to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../src")))

# Mock AppDaemon modules before importing router
# We need to mock the entire module structure appdaemon.plugins.hass.hassapi
ad_mock = MagicMock()
hass_api_mock = MagicMock()
ad_mock.plugins.hass.hassapi = hass_api_mock
sys.modules["appdaemon"] = ad_mock
sys.modules["appdaemon.plugins"] = ad_mock.plugins
sys.modules["appdaemon.plugins.hass"] = ad_mock.plugins.hass
sys.modules["appdaemon.plugins.hass.hassapi"] = hass_api_mock


# Define a base class for Hass so our router can inherit from it
class MockHass:
    def __init__(self, *args: Any, **kwargs: Any) -> None:
        self.args = kwargs.get("args", {})

    def get_state(self, entity_id: str, **kwargs: Any) -> Any:
        pass

    def call_service(self, service: str, **kwargs: Any) -> Any:
        pass

    def log(self, message: str, level: str = "INFO") -> None:
        pass

    def listen_event(
        self, callback: Any, event: str | None = None, **kwargs: Any
    ) -> Any:
        pass


hass_api_mock.Hass = MockHass

# Now we can import router
from router import NotificationRouter  # noqa: E402


@pytest.fixture
def mock_hass_methods() -> MagicMock:
    """Returns a mock object with methods to verify calls."""
    return MagicMock()


@pytest.fixture
def router(mock_hass_methods: MagicMock, tmp_path: Any) -> NotificationRouter:
    """Returns a NotificationRouter instance with mocked methods."""
    db_path = tmp_path / "test_notifications.db"

    # Create instance
    app = NotificationRouter(
        ad=MagicMock(),
        name="test_router",
        logging=MagicMock(),
        args={
            "database_path": str(db_path),
            "sleep_entity": "input_boolean.sleep",
            "presence_entity": "device_tracker.phone",
            "notify_service": "notify.mobile_app",
            "backup_notify_service": "notify.backup",
        },
        config=MagicMock(),
        app_config=MagicMock(),
        global_vars=MagicMock(),
    )

    # Patch the methods with our mock to verify calls
    # We assign the mock method to the instance method attribute
    # In Python, instance methods are attributes.
    app.get_state = mock_hass_methods.get_state
    app.call_service = mock_hass_methods.call_service
    app.log = mock_hass_methods.log
    app.listen_event = mock_hass_methods.listen_event

    # Set default behaviors
    # Default: not sleeping, home? No, home is "home"
    app.get_state.return_value = "off"

    # Run initialize
    app.initialize()

    return app
