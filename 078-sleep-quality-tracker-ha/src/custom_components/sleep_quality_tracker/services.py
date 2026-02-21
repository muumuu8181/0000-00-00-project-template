"""Service logic for Sleep Quality Tracker."""

import logging

import voluptuous as vol
from homeassistant.const import ATTR_ENTITY_ID
from homeassistant.core import HomeAssistant, ServiceCall
from homeassistant.helpers import config_validation as cv

from .const import DOMAIN, SCORE_GOOD, SCORE_POOR

_LOGGER = logging.getLogger(__name__)

SERVICE_APPLY_MORNING_ADJUSTMENTS = "apply_morning_adjustments"

CONF_SLEEP_SCORE_ENTITY = "sleep_score_entity_id"
CONF_LIGHT_ENTITIES = "light_entities"
CONF_CLIMATE_ENTITY = "climate_entity_id"
CONF_COFFEE_ENTITY = "coffee_maker_entity_id"

SERVICE_SCHEMA = vol.Schema(
    {
        vol.Required(CONF_SLEEP_SCORE_ENTITY): cv.entity_id,
        vol.Optional(CONF_LIGHT_ENTITIES): cv.entity_ids,
        vol.Optional(CONF_CLIMATE_ENTITY): cv.entity_id,
        vol.Optional(CONF_COFFEE_ENTITY): cv.entity_id,
    }
)


async def async_setup_services(hass: HomeAssistant) -> None:
    """Set up the services for the integration."""

    async def handle_morning_adjustments(call: ServiceCall) -> None:
        """Handle the morning adjustments service call."""
        score_entity = call.data[CONF_SLEEP_SCORE_ENTITY]
        state = hass.states.get(score_entity)

        if not state or state.state in ("unknown", "unavailable"):
            _LOGGER.warning("Sleep score entity %s is not available", score_entity)
            return

        try:
            score = int(float(state.state))
        except ValueError:
            _LOGGER.error(
                "Sleep score entity %s has invalid state: %s", score_entity, state.state
            )
            return

        lights = call.data.get(CONF_LIGHT_ENTITIES)
        climate = call.data.get(CONF_CLIMATE_ENTITY)
        coffee = call.data.get(CONF_COFFEE_ENTITY)

        _LOGGER.info("Adjusting morning routine based on sleep score: %s", score)

        if score >= SCORE_GOOD:
            # Good sleep: Bright lights, Standard Temp (21), Coffee On
            if lights:
                await hass.services.async_call(
                    "light", "turn_on", {ATTR_ENTITY_ID: lights, "brightness_pct": 100}
                )
            if climate:
                await hass.services.async_call(
                    "climate",
                    "set_temperature",
                    {ATTR_ENTITY_ID: climate, "temperature": 21},
                )
            if coffee:
                await hass.services.async_call(
                    "switch", "turn_on", {ATTR_ENTITY_ID: coffee}
                )

        elif score <= SCORE_POOR:
            # Poor sleep: Soft lights, Warmer Temp (23), Coffee On
            if lights:
                await hass.services.async_call(
                    "light", "turn_on", {ATTR_ENTITY_ID: lights, "brightness_pct": 20}
                )
            if climate:
                await hass.services.async_call(
                    "climate",
                    "set_temperature",
                    {ATTR_ENTITY_ID: climate, "temperature": 23},
                )
            if coffee:
                await hass.services.async_call(
                    "switch", "turn_on", {ATTR_ENTITY_ID: coffee}
                )

        else:
            # Average sleep: Medium lights, Medium Temp (22), Coffee On
            if lights:
                await hass.services.async_call(
                    "light", "turn_on", {ATTR_ENTITY_ID: lights, "brightness_pct": 50}
                )
            if climate:
                await hass.services.async_call(
                    "climate",
                    "set_temperature",
                    {ATTR_ENTITY_ID: climate, "temperature": 22},
                )
            if coffee:
                await hass.services.async_call(
                    "switch", "turn_on", {ATTR_ENTITY_ID: coffee}
                )

    hass.services.async_register(
        DOMAIN,
        SERVICE_APPLY_MORNING_ADJUSTMENTS,
        handle_morning_adjustments,
        schema=SERVICE_SCHEMA,
    )
