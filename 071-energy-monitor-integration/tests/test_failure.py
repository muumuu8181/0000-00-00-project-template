"""Test failure scenarios."""

from unittest.mock import patch

from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.energy_monitor.const import CONF_COST_PER_KWH, CONF_HOST, DOMAIN


async def test_api_failure_startup(hass: HomeAssistant) -> None:
    """Test API failure during startup."""
    entry = MockConfigEntry(
        domain=DOMAIN,
        data={CONF_HOST: "simulate", CONF_COST_PER_KWH: 0.15},
    )
    entry.add_to_hass(hass)

    with patch(
        "custom_components.energy_monitor.EnergyMonitorApiClient.async_get_data",
        side_effect=Exception("API Error"),
    ):
        # async_setup should return False (failed) and set state to SETUP_RETRY
        assert not await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()

    assert entry.state.value == "setup_retry"
