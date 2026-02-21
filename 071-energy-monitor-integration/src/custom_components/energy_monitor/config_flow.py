"""Config flow for Energy Monitor integration."""

from __future__ import annotations

import logging
from typing import Any

import voluptuous as vol
from homeassistant.config_entries import ConfigFlow as BaseConfigFlow
from homeassistant.config_entries import ConfigFlowResult

from .const import CONF_COST_PER_KWH, CONF_HOST, DEFAULT_COST_PER_KWH, DOMAIN

_LOGGER = logging.getLogger(__name__)

STEP_USER_DATA_SCHEMA = vol.Schema(
    {
        vol.Required(CONF_HOST, default="simulate"): str,
        vol.Required(CONF_COST_PER_KWH, default=DEFAULT_COST_PER_KWH): float,
    }
)


class ConfigFlow(BaseConfigFlow, domain=DOMAIN):
    """Handle a config flow for Energy Monitor."""

    VERSION = 1

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Handle the initial step."""
        errors: dict[str, str] = {}
        if user_input is not None:
            try:
                return self.async_create_entry(
                    title=user_input[CONF_HOST], data=user_input
                )
            except Exception:  # pylint: disable=broad-except
                _LOGGER.exception("Unexpected exception")
                errors["base"] = "unknown"

        return self.async_show_form(
            step_id="user", data_schema=STEP_USER_DATA_SCHEMA, errors=errors
        )
