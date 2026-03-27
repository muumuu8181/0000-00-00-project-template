"""Test config flow."""

from homeassistant import config_entries
from homeassistant.const import CONF_HOST
from homeassistant.core import HomeAssistant

from custom_components.energy_monitor.const import (
    CONF_ANOMALY_THRESHOLD,
    CONF_COST_PER_KWH,
    DOMAIN,
)


async def test_form(hass: HomeAssistant) -> None:
    """Test we get the form."""
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    assert result["type"] == "form"
    assert result["errors"] is None

    result2 = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {
            CONF_HOST: "1.1.1.1",
            CONF_COST_PER_KWH: 0.1,
            CONF_ANOMALY_THRESHOLD: 1000,
        },
    )
    await hass.async_block_till_done()

    assert result2["type"] == "create_entry"
    assert result2["title"] == "Energy Monitor"
    assert result2["data"] == {
        CONF_HOST: "1.1.1.1",
        CONF_COST_PER_KWH: 0.1,
        CONF_ANOMALY_THRESHOLD: 1000,
    }
