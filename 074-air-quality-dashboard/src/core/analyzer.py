from typing import List, Dict, ClassVar
from .models import AirQualityData, HealthRecommendation, AirQualityAlert


class HealthAnalyzer:
    THRESHOLDS: ClassVar[Dict[str, Dict[str, float]]] = {
        "pm25": {"good": 12.0, "moderate": 35.4, "unhealthy": 55.4},
        "co2": {"good": 800.0, "moderate": 1200.0, "unhealthy": 2000.0},
        "voc": {"good": 250.0, "moderate": 500.0, "unhealthy": 1000.0},
        "humidity": {"min": 30.0, "max": 60.0},
    }

    def analyze(self, data: AirQualityData) -> HealthRecommendation:
        alerts = self.check_alerts(data)
        if any(alert.severity == "critical" for alert in alerts):
            return HealthRecommendation(
                level="Hazardous",
                message="Critical air quality levels detected! Take immediate action.",
                action_required=True,
            )
        elif any(alert.severity == "warning" for alert in alerts):
            return HealthRecommendation(
                level="Unhealthy",
                message="Air quality is degrading. Consider ventilation.",
                action_required=True,
            )
        elif (
            data.co2 > self.THRESHOLDS["co2"]["moderate"]
            or data.pm25 > self.THRESHOLDS["pm25"]["good"]
        ):
            return HealthRecommendation(
                level="Moderate",
                message="Air quality is acceptable but could be improved.",
                action_required=False,
            )
        else:
            return HealthRecommendation(
                level="Good", message="Air quality is excellent.", action_required=False
            )

    def check_alerts(self, data: AirQualityData) -> List[AirQualityAlert]:
        alerts = []

        # PM2.5
        if data.pm25 > self.THRESHOLDS["pm25"]["unhealthy"]:
            alerts.append(
                AirQualityAlert(
                    "critical",
                    "PM2.5",
                    data.pm25,
                    self.THRESHOLDS["pm25"]["unhealthy"],
                    "High PM2.5 levels!",
                )
            )
        elif data.pm25 > self.THRESHOLDS["pm25"]["moderate"]:
            alerts.append(
                AirQualityAlert(
                    "warning",
                    "PM2.5",
                    data.pm25,
                    self.THRESHOLDS["pm25"]["moderate"],
                    "Elevated PM2.5 levels.",
                )
            )

        # CO2
        if data.co2 > self.THRESHOLDS["co2"]["unhealthy"]:
            alerts.append(
                AirQualityAlert(
                    "critical",
                    "CO2",
                    data.co2,
                    self.THRESHOLDS["co2"]["unhealthy"],
                    "Dangerous CO2 levels! Ventilate immediately.",
                )
            )
        elif data.co2 > self.THRESHOLDS["co2"]["moderate"]:
            alerts.append(
                AirQualityAlert(
                    "warning",
                    "CO2",
                    data.co2,
                    self.THRESHOLDS["co2"]["moderate"],
                    "Stuffy air (High CO2).",
                )
            )

        # VOC
        if data.voc > self.THRESHOLDS["voc"]["unhealthy"]:
            alerts.append(
                AirQualityAlert(
                    "critical",
                    "VOC",
                    data.voc,
                    self.THRESHOLDS["voc"]["unhealthy"],
                    "High VOC levels! Check for chemical sources.",
                )
            )

        # Humidity
        if data.humidity < self.THRESHOLDS["humidity"]["min"]:
            alerts.append(
                AirQualityAlert(
                    "warning",
                    "Humidity",
                    data.humidity,
                    self.THRESHOLDS["humidity"]["min"],
                    "Air is too dry.",
                )
            )
        elif data.humidity > self.THRESHOLDS["humidity"]["max"]:
            alerts.append(
                AirQualityAlert(
                    "warning",
                    "Humidity",
                    data.humidity,
                    self.THRESHOLDS["humidity"]["max"],
                    "High humidity. Mold risk.",
                )
            )

        return alerts
