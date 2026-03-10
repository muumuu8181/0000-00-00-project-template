from unittest.mock import MagicMock

from src.main import VoiceCommandExtender


def test_integration_regex_power() -> None:
    extender = VoiceCommandExtender()
    extender.ha_client = MagicMock()
    extender.ha_client.get_state.return_value = {
        "state": "HVAC",
        "attributes": {"usage": "15kWh"},
    }

    result = extender.process_command("what used the most power today")
    assert result.success
    assert "HVAC" in result.message


def test_integration_regex_laundry() -> None:
    extender = VoiceCommandExtender()
    extender.ha_client = MagicMock()
    extender.ha_client.get_state.return_value = {"state": "running"}
    extender.ha_client.post_service.return_value = True

    result = extender.process_command("remind me when the laundry finishes")
    assert result.success
    assert "remind" in result.message.lower()


def test_integration_no_match() -> None:
    extender = VoiceCommandExtender()
    result = extender.process_command("dance for me")
    assert not result.success
    assert "didn't understand" in result.message
