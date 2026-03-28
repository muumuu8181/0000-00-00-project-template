import requests
from typing import Dict, Any, Union


class WeatherServiceError(Exception):
    """Custom exception for weather service errors."""

    pass


def get_weather_forecast(api_key: str, lat: float, lon: float) -> float:
    """
    Fetches the current temperature from OpenWeatherMap.
    Returns the temperature in Celsius.

    Args:
        api_key: OpenWeatherMap API key
        lat: Latitude
        lon: Longitude

    Returns:
        float: Current temperature in Celsius

    Raises:
        WeatherServiceError: If the API call fails or returns invalid data
    """
    url = "https://api.openweathermap.org/data/2.5/weather"
    params: Dict[str, Union[str, float]] = {
        "lat": lat,
        "lon": lon,
        "appid": api_key,
        "units": "metric",
    }

    try:
        response = requests.get(url, params=params, timeout=10)
        response.raise_for_status()
        data: Dict[str, Any] = response.json()

        if "main" not in data or "temp" not in data["main"]:
            raise WeatherServiceError("Invalid response structure from OpenWeatherMap")

        return float(data["main"]["temp"])

    except requests.RequestException as e:
        raise WeatherServiceError(f"Failed to fetch weather data: {e}")
