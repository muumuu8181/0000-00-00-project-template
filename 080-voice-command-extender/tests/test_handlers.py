from unittest.mock import MagicMock

from src.handlers.laundry_reminder import handle_laundry_reminder
from src.handlers.power_usage import handle_power_usage
from src.models import Intent


def test_power_usage_handler_today() -> None:
    intent = Intent(name="PowerUsage", slots={"timeframe": "today"})
    mock_client = MagicMock()
    mock_client.get_state.return_value = {
        "state": "HVAC",
        "attributes": {"usage": "15kWh"},
    }

    result = handle_power_usage(intent, mock_client)
    assert result.success
    assert "HVAC" in result.message
    assert result.data is not None
    assert result.data["device"] == "HVAC"
    mock_client.get_state.assert_called_with("sensor.top_power_consumer_today")


def test_power_usage_handler_no_data() -> None:
    intent = Intent(name="PowerUsage", slots={"timeframe": "today"})
    mock_client = MagicMock()
    mock_client.get_state.return_value = None

    result = handle_power_usage(intent, mock_client)
    assert not result.success
    assert "Could not retrieve" in result.message


def test_laundry_reminder_handler_success() -> None:
    intent = Intent(name="LaundryReminder")
    mock_client = MagicMock()
    mock_client.get_state.return_value = {"state": "running"}
    mock_client.post_service.return_value = True

    result = handle_laundry_reminder(intent, mock_client)
    assert result.success
    assert "remind" in result.message.lower()
    mock_client.post_service.assert_called_once()


def test_laundry_reminder_handler_not_running() -> None:
    intent = Intent(name="LaundryReminder")
    mock_client = MagicMock()
    mock_client.get_state.return_value = {"state": "idle"}

    result = handle_laundry_reminder(intent, mock_client)
    assert not result.success
    assert "not running" in result.message


def test_laundry_reminder_handler_no_connection() -> None:
    intent = Intent(name="LaundryReminder")
    mock_client = MagicMock()
    mock_client.get_state.return_value = None

    result = handle_laundry_reminder(intent, mock_client)
    assert not result.success
    assert "Is HA connected" in result.message
