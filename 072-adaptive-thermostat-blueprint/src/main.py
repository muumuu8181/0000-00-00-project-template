import os
import sys
import argparse
import requests
from typing import NoReturn
from dotenv import load_dotenv

# Adjust path to find sibling modules if running as script
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from src.weather_service import get_weather_forecast, WeatherServiceError
from src.thermostat_logic import (
    calculate_thermostat_setting,
    OccupancyStatus,
    ElectricityPriceTier,
    ThermostatMode,
)


def fail(message: str) -> NoReturn:
    print(f"Error: {message}", file=sys.stderr)
    sys.exit(1)


def set_thermostat(
    ha_url: str, ha_token: str, entity_id: str, temperature: float, mode: str
) -> None:
    """Sets the thermostat state via Home Assistant REST API."""
    url = f"{ha_url}/api/services/climate/set_temperature"
    headers = {
        "Authorization": f"Bearer {ha_token}",
        "Content-Type": "application/json",
    }
    payload = {
        "entity_id": entity_id,
        "temperature": temperature,
        "hvac_mode": mode,
    }

    try:
        response = requests.post(url, json=payload, headers=headers, timeout=10)
        response.raise_for_status()
        print(f"Successfully set {entity_id} to {temperature}°C ({mode})")
    except requests.RequestException as e:
        fail(f"Failed to set thermostat: {e}")


def main() -> None:
    load_dotenv()

    parser = argparse.ArgumentParser(
        description="Calculate adaptive thermostat settings."
    )
    parser.add_argument(
        "--occupancy",
        type=str,
        choices=[e.value for e in OccupancyStatus],
        help="Occupancy status (home/away)",
    )
    parser.add_argument(
        "--price",
        type=str,
        choices=[e.value for e in ElectricityPriceTier],
        help="Electricity price tier (normal/high/low)",
    )
    parser.add_argument(
        "--mode",
        type=str,
        choices=[e.value for e in ThermostatMode],
        help="Thermostat mode (heat/cool/off)",
    )
    parser.add_argument(
        "--thermostat",
        type=str,
        help="Thermostat entity ID (e.g., climate.living_room)",
    )
    parser.add_argument(
        "--outdoor-temp", type=float, help="Override outdoor temperature"
    )

    args = parser.parse_args()

    api_key = os.environ.get("OPENWEATHERMAP_API_KEY")
    if not api_key:
        fail("OPENWEATHERMAP_API_KEY not set")

    lat_str = os.environ.get("LATITUDE")
    lon_str = os.environ.get("LONGITUDE")

    if not lat_str or not lon_str:
        fail("LATITUDE and LONGITUDE must be set")

    try:
        lat = float(lat_str)
        lon = float(lon_str)
    except ValueError:
        fail("LATITUDE and LONGITUDE must be valid numbers")

    price_tier_str = (
        args.price or os.environ.get("ELECTRICITY_PRICE_TIER", "normal")
    ).lower()
    try:
        price_tier = ElectricityPriceTier(price_tier_str)
    except ValueError:
        print(
            f"Warning: Invalid price tier '{price_tier_str}', defaulting to normal",
            file=sys.stderr,
        )
        price_tier = ElectricityPriceTier.NORMAL

    occupancy_str = (
        args.occupancy or os.environ.get("OCCUPANCY_STATUS", "home")
    ).lower()
    try:
        occupancy = OccupancyStatus(occupancy_str)
    except ValueError:
        print(
            f"Warning: Invalid occupancy '{occupancy_str}', defaulting to home",
            file=sys.stderr,
        )
        occupancy = OccupancyStatus.HOME

    mode_str = (args.mode or os.environ.get("THERMOSTAT_MODE", "heat")).lower()
    try:
        mode = ThermostatMode(mode_str)
    except ValueError:
        print(
            f"Warning: Invalid mode '{mode_str}', defaulting to heat", file=sys.stderr
        )
        mode = ThermostatMode.HEAT

    if args.outdoor_temp is not None:
        outdoor_temp = args.outdoor_temp
        print(f"Using provided Outdoor Temperature: {outdoor_temp}°C")
    else:
        try:
            outdoor_temp = get_weather_forecast(api_key, lat, lon)
            print(f"Outdoor Temperature: {outdoor_temp}°C")
        except WeatherServiceError as e:
            fail(f"Error fetching weather: {e}")

    setting = calculate_thermostat_setting(
        outdoor_temp=outdoor_temp,
        occupancy=occupancy,
        price_tier=price_tier,
        season_mode=mode,
    )

    ha_url = os.environ.get("HA_URL")
    ha_token = os.environ.get("HA_TOKEN")

    if args.thermostat and ha_url and ha_token:
        set_thermostat(
            ha_url,
            ha_token,
            args.thermostat,
            setting["temperature"],
            setting["mode"].value,
        )
    else:
        if args.thermostat and (not ha_url or not ha_token):
            print(
                "Warning: --thermostat provided but HA_URL or HA_TOKEN missing.",
                file=sys.stderr,
            )

        print(
            f"Recommended Setting: Mode={setting['mode'].value}, Temp={setting['temperature']}°C"
        )


if __name__ == "__main__":
    main()
