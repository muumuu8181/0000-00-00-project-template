import logging
from datetime import datetime

from .clients import HomeAssistantClient, WeatherClient
from .config import settings
from .database import DatabaseManager
from .models import PlantStatus, WateringEvent

logger = logging.getLogger(__name__)


class WateringManager:
    def __init__(
        self,
        db_manager: DatabaseManager,
        ha_client: HomeAssistantClient,
        weather_client: WeatherClient,
    ):
        self.db = db_manager
        self.ha = ha_client
        self.weather = weather_client

    def check_and_water(self) -> PlantStatus:
        """
        Check conditions and water if necessary.
        Returns the status after the operation.
        """
        try:
            # 1. Get current moisture
            sensor_data = self.ha.get_sensor_state(settings.SENSOR_ENTITY_ID)
            current_moisture = float(sensor_data.state)
        except Exception as e:
            logger.error(f"Failed to read sensor: {e}")
            return PlantStatus(
                current_moisture=-1.0,
                is_raining=False,
                last_watered=None,
                needs_water=False,
                message=f"Error reading sensor: {e}",
            )

        # 2. Check weather
        try:
            weather_data = self.weather.get_forecast(
                settings.LATITUDE, settings.LONGITUDE
            )
            is_raining = weather_data.will_rain
        except Exception as e:
            logger.error(f"Failed to check weather: {e}")
            # Fail-safe: assume rain if weather check fails? Or assume dry?
            # Let's assume dry but log error.
            is_raining = False
            weather_data = None  # type: ignore

        # 3. Decision logic
        needs_water = (
            current_moisture < settings.MOISTURE_THRESHOLD
        ) and not is_raining

        message = "Moisture acceptable."
        if needs_water:
            message = "Watering started."
            self.water_plant(current_moisture, is_raining)
        elif is_raining:
            message = "Skipping watering due to rain."
        elif current_moisture < settings.MOISTURE_THRESHOLD:
            # Should be caught by needs_water logic, but just in case
            pass

        last_event = self.db.get_last_watering()
        last_watered = last_event.timestamp if last_event else None

        return PlantStatus(
            current_moisture=current_moisture,
            is_raining=is_raining,
            last_watered=last_watered,
            needs_water=needs_water,
            message=message,
        )

    def water_plant(self, current_moisture: float, is_raining: bool) -> bool:
        """
        Trigger the watering action.
        """
        try:
            # Call HA service to turn on pump
            success = self.ha.call_service(
                "switch", "turn_on", {"entity_id": settings.PUMP_ENTITY_ID}
            )
            if success:
                # Wait for duration (this is blocking, ideally should be async or handled by HA automation)
                # But since we are just triggering, we might rely on HA to turn it off after delay?
                # Or we explicitly turn it off.
                # Let's assume we turn it off after duration.
                import time

                time.sleep(settings.WATER_DURATION)
                self.ha.call_service(
                    "switch", "turn_off", {"entity_id": settings.PUMP_ENTITY_ID}
                )

                # Log event
                event = WateringEvent(
                    timestamp=datetime.now(),
                    duration_seconds=settings.WATER_DURATION,
                    moisture_before=current_moisture,
                    weather_condition="Rainy" if is_raining else "Clear",
                    success=True,
                    message="Watering cycle completed",
                )
                self.db.log_watering(event)
                logger.info("Watering completed successfully.")
                return True
            else:
                logger.error("Failed to turn on pump.")
                return False

        except Exception as e:
            logger.error(f"Watering failed: {e}")
            event = WateringEvent(
                timestamp=datetime.now(),
                duration_seconds=0,
                moisture_before=current_moisture,
                weather_condition="Unknown",
                success=False,
                message=str(e),
            )
            self.db.log_watering(event)
            return False
