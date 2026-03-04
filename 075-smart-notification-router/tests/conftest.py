import pytest
import os

# Assuming src is in python path or conftest is run from root
import sys

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from src.router import SmartNotificationRouter
from src.database import Database


class TestableRouter(SmartNotificationRouter):
    """
    A subclass of SmartNotificationRouter that mocks out AppDaemon methods
    for testing purposes.
    """

    def __init__(self, **kwargs):
        # Setup mock environment first
        self.args = kwargs.get("args", {})
        self.listen_event_calls = []
        self.get_state_mocks = {}
        self.service_calls = []
        self.scheduler_calls = []
        self.cancel_timer_calls = []
        self.logs = []

        # Initialize the app logic
        # We manually call initialize because the AD runtime isn't doing it
        self.initialize()

    def listen_event(self, callback, event=None, **kwargs):
        self.listen_event_calls.append(
            {"callback": callback, "event": event, "kwargs": kwargs}
        )

    def get_state(self, entity_id, **kwargs):
        return self.get_state_mocks.get(entity_id)

    def set_state(self, entity_id, state):
        """Helper to set mock state."""
        self.get_state_mocks[entity_id] = state

    def call_service(self, service, **kwargs):
        self.service_calls.append({"service": service, "kwargs": kwargs})

    def run_in(self, callback, seconds, **kwargs):
        handle = f"timer_{len(self.scheduler_calls)}"
        self.scheduler_calls.append(
            {
                "handle": handle,
                "callback": callback,
                "seconds": seconds,
                "kwargs": kwargs,
            }
        )
        return handle

    def cancel_timer(self, handle):
        self.cancel_timer_calls.append(handle)

    def log(self, message, level="INFO"):
        self.logs.append({"level": level, "message": message})


@pytest.fixture
def mock_db_path(tmp_path):
    """Create a temporary database path."""
    db_file = tmp_path / "test_notifications.db"
    return str(db_file)


@pytest.fixture
def router(mock_db_path):
    """
    Fixture to provide a configured TestableRouter instance.
    """
    config = {
        "db_path": mock_db_path,
        "sleep_entity": "input_boolean.sleep_mode",
        "escalation_delay": 60,
        "backup_target": "notify.mobile_app_backup",
        "users": [
            {
                "name": "alice",
                "tracker": "person.alice",
                "notify_service": "notify.mobile_app_alice",
            },
            {
                "name": "bob",
                "tracker": "person.bob",
                "notify_service": "notify.mobile_app_bob",
            },
        ],
    }

    # Instantiate the router
    app = TestableRouter(args=config)

    # Ensure DB is fresh
    app.db = Database(mock_db_path)

    return app
