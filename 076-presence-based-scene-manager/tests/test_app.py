from typing import Any
from unittest.mock import MagicMock, patch

import appdaemon.plugins.hass.hassapi
import pytest


# Define a dummy base class to replace hass.Hass
class DummyHass:
    def __init__(self, *args: Any, **kwargs: Any) -> None:
        self.args: dict[str, Any] = {}

    def listen_state(self, *args: Any, **kwargs: Any) -> None:
        pass

    def listen_event(self, *args: Any, **kwargs: Any) -> None:
        pass

    def log(self, *args: Any, **kwargs: Any) -> None:
        pass

    def error(self, *args: Any, **kwargs: Any) -> None:
        pass


# Patch the Hass class on the real module before importing src.app
appdaemon.plugins.hass.hassapi.Hass = DummyHass  # type: ignore

from src.app import PresenceSceneManager  # noqa: E402


@pytest.fixture
def mock_app() -> Any:
    # Now PresenceSceneManager is a real class inheriting from DummyHass
    app = PresenceSceneManager()  # type: ignore

    # Mock standard AD methods on the instance so we can track calls
    app.log = MagicMock()  # type: ignore
    app.error = MagicMock()  # type: ignore
    app.listen_state = MagicMock()  # type: ignore
    app.listen_event = MagicMock()  # type: ignore

    return app


def test_initialize(mock_app: Any) -> None:
    mock_app.args = {
        "db_path": ":memory:",
        "presence_entities": ["sensor.person1", "sensor.person2"],
    }

    # Patch dependencies created in initialize
    with patch("src.app.DatabaseManager") as mock_db, patch("src.app.PatternAnalyzer"):

        mock_app.initialize()

        mock_db.assert_called_with(":memory:")
        mock_db.return_value.init_db.assert_called_once()

        # Check listeners
        assert mock_app.listen_state.call_count == 2
        mock_app.listen_state.assert_any_call(
            mock_app.on_presence_change, "sensor.person1"
        )
        mock_app.listen_state.assert_any_call(
            mock_app.on_presence_change, "sensor.person2"
        )

        mock_app.listen_event.assert_called_with(
            mock_app.on_scene_activate,
            "call_service",
            domain="scene",
            service="turn_on",
        )


def test_on_presence_change(mock_app: Any) -> None:
    # Manually inject mocks for db and analyzer since we skip initialize
    mock_app.db = MagicMock()
    mock_app.analyzer = MagicMock()

    # Spy on evaluate_automation
    with patch.object(mock_app, "evaluate_automation") as mock_eval:
        mock_app.on_presence_change("sensor.p1", "state", "away", "home", {})

        mock_app.db.log_event.assert_called_with("sensor.p1", "home", "presence_change")
        mock_eval.assert_called_with(trigger_entity="sensor.p1", trigger_state="home")


def test_on_scene_activate(mock_app: Any) -> None:
    mock_app.db = MagicMock()

    event_data = {"service_data": {"entity_id": "scene.movie"}}

    mock_app.on_scene_activate("call_service", event_data, {})

    mock_app.db.log_event.assert_called_with("scene.movie", "on", "scene_activation")


def test_evaluate_automation(mock_app: Any) -> None:
    mock_app.db = MagicMock()
    mock_app.analyzer = MagicMock()

    mock_app.db.get_recent_events.return_value = []
    mock_app.analyzer.suggest_scene.return_value = ("scene.test", 0.8)

    mock_app.evaluate_automation(trigger_entity="sensor.p1", trigger_state="home")

    mock_app.log.assert_called()
    assert "Suggestion" in str(mock_app.log.call_args)
