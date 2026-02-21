import os
import requests
from typing import Dict, Any, Optional


class WeatherServiceError(Exception):
    """Custom exception for WeatherService errors."""

    pass


class WeatherService:
    def __init__(self, api_key: Optional[str] = None):
        self.api_key = api_key or os.getenv("OPENWEATHERMAP_API_KEY")
        if not self.api_key:
            raise ValueError("OpenWeatherMap API key is required.")
        self.base_url = "https://api.openweathermap.org/data/2.5"

    def get_current_weather(self, lat: float, lon: float) -> Dict[str, Any]:
        """
        Fetches current weather data for the given coordinates.

        Args:
            lat: Latitude.
            lon: Longitude.

        Returns:
            A dictionary containing weather data.

        Raises:
            WeatherServiceError: If the API call fails.
        """
        try:
            url = f"{self.base_url}/weather"
            params = {"lat": lat, "lon": lon, "appid": self.api_key, "units": "metric"}
            response = requests.get(url, params=params, timeout=10)
            response.raise_for_status()
            return response.json()
        except requests.RequestException as e:
            raise WeatherServiceError(f"Failed to fetch weather data: {e}")

    def get_forecast(self, lat: float, lon: float) -> Dict[str, Any]:
        """
        Fetches weather forecast data for the given coordinates.

        Args:
            lat: Latitude.
            lon: Longitude.

        Returns:
            A dictionary containing forecast data.

        Raises:
            WeatherServiceError: If the API call fails.
        """
        try:
            url = f"{self.base_url}/forecast"
            params = {"lat": lat, "lon": lon, "appid": self.api_key, "units": "metric"}
            response = requests.get(url, params=params, timeout=10)
            response.raise_for_status()
            return response.json()
        except requests.RequestException as e:
            raise WeatherServiceError(f"Failed to fetch forecast data: {e}")
