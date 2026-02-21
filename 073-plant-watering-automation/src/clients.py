import requests
from datetime import datetime
from typing import Dict, Any
from .models import SensorData, WeatherData


class HomeAssistantClient:
    def __init__(self, base_url: str, token: str):
        self.base_url = base_url.rstrip("/")
        self.headers = {
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
        }

    def get_sensor_state(self, entity_id: str) -> SensorData:
        url = f"{self.base_url}/states/{entity_id}"
        response = requests.get(url, headers=self.headers, timeout=10)
        response.raise_for_status()
        data = response.json()
        return SensorData(
            entity_id=data["entity_id"],
            state=data["state"],
            attributes=data.get("attributes", {}),
            last_updated=datetime.fromisoformat(data["last_updated"]),
        )

    def call_service(
        self, domain: str, service: str, service_data: Dict[str, Any]
    ) -> bool:
        url = f"{self.base_url}/services/{domain}/{service}"
        response = requests.post(
            url, headers=self.headers, json=service_data, timeout=10
        )
        if response.status_code == 200:
            return True
        return False


class WeatherClient:
    def get_forecast(self, latitude: float, longitude: float) -> WeatherData:
        """
        Fetch weather forecast from Open-Meteo (free API).
        """
        url = "https://api.open-meteo.com/v1/forecast"
        params = {
            "latitude": str(latitude),
            "longitude": str(longitude),
            "daily": "precipitation_probability_max,weathercode",
            "timezone": "auto",
            "forecast_days": "1",
        }
        response = requests.get(url, params=params, timeout=10)
        response.raise_for_status()
        data = response.json()

        daily = data.get("daily", {})
        precip_prob = (
            daily.get("precipitation_probability_max", [0])[0]
            if "precipitation_probability_max" in daily
            else 0.0
        )
        weather_code = daily.get("weathercode", [0])[0] if "weathercode" in daily else 0

        # WMO Weather interpretation codes (simplified)
        # 51, 53, 55: Drizzle
        # 61, 63, 65: Rain
        # 80, 81, 82: Rain showers
        # 95, 96, 99: Thunderstorm
        rain_codes = [
            51,
            53,
            55,
            56,
            57,
            61,
            63,
            65,
            66,
            67,
            80,
            81,
            82,
            95,
            96,
            99,
        ]
        will_rain = weather_code in rain_codes or precip_prob > 50

        return WeatherData(
            will_rain=will_rain,
            precipitation_probability=float(precip_prob),
            description=f"Code: {weather_code}, Prob: {precip_prob}%",
        )
