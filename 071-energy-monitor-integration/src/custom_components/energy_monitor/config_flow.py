"""Config flow for Energy Monitor."""

from __future__ import annotations

from typing import Any

import voluptuous as vol
from homeassistant import config_entries
from homeassistant.data_entry_flow import FlowResult

from .const import (
    CONF_ANOMALY_THRESHOLD,
    CONF_COST_PER_KWH,
    CONF_HOST,
    DEFAULT_ANOMALY_THRESHOLD,
    DEFAULT_COST_PER_KWH,
    DEFAULT_HOST,
    DOMAIN,
)


class ConfigFlow(config_entries.ConfigFlow, domain=DOMAIN):  # type: ignore[call-arg]
    """Handle a config flow for Energy Monitor."""

    VERSION = 1

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Handle the initial step."""
        if user_input is None:
            return self.async_show_form(
                step_id="user",
                data_schema=vol.Schema(
                    {
                        vol.Required(CONF_HOST, default=DEFAULT_HOST): str,
                        vol.Required(
                            CONF_COST_PER_KWH, default=DEFAULT_COST_PER_KWH
                        ): float,
                        vol.Required(
                            CONF_ANOMALY_THRESHOLD, default=DEFAULT_ANOMALY_THRESHOLD
                        ): int,
                    }
                ),
            )

        return self.async_create_entry(title="Energy Monitor", data=user_input)
