from enum import Enum
from typing import TypedDict


class OccupancyStatus(str, Enum):
    HOME = "home"
    AWAY = "away"


class ElectricityPriceTier(str, Enum):
    NORMAL = "normal"
    HIGH = "high"
    LOW = "low"


class ThermostatMode(str, Enum):
    HEAT = "heat"
    COOL = "cool"
    OFF = "off"


class ThermostatSetting(TypedDict):
    mode: ThermostatMode
    temperature: float


def calculate_thermostat_setting(
    outdoor_temp: float,
    occupancy: OccupancyStatus,
    price_tier: ElectricityPriceTier,
    season_mode: ThermostatMode = ThermostatMode.HEAT,
) -> ThermostatSetting:
    """
    Calculates the target thermostat setting based on inputs.
    """
    # Base settings
    base_heat = 21.0
    base_cool = 24.0

    eco_heat = 15.0
    eco_cool = 28.0

    high_price_adjustment = 2.0  # shift away from comfort to save energy
    low_price_adjustment = 1.0  # shift towards more comfort/pre-conditioning

    if season_mode == ThermostatMode.OFF:
        return {"mode": ThermostatMode.OFF, "temperature": 0.0}

    if occupancy == OccupancyStatus.AWAY:
        if season_mode == ThermostatMode.HEAT:
            return {"mode": ThermostatMode.HEAT, "temperature": eco_heat}
        else:
            return {"mode": ThermostatMode.COOL, "temperature": eco_cool}

    # Occupancy is HOME
    target_temp = base_heat if season_mode == ThermostatMode.HEAT else base_cool

    if price_tier == ElectricityPriceTier.HIGH:
        if season_mode == ThermostatMode.HEAT:
            target_temp -= high_price_adjustment
        else:
            target_temp += high_price_adjustment
    elif price_tier == ElectricityPriceTier.LOW:
        if season_mode == ThermostatMode.HEAT:
            target_temp += low_price_adjustment
        else:
            target_temp -= low_price_adjustment

    # Extreme weather adjustment
    if season_mode == ThermostatMode.HEAT and outdoor_temp < 0:
        target_temp += 0.5
    elif season_mode == ThermostatMode.COOL and outdoor_temp > 30:
        target_temp -= 0.5

    return {"mode": season_mode, "temperature": target_temp}
