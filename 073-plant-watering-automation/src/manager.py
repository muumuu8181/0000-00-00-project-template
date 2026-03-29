import asyncio
import logging
import os
from typing import Optional

from src.database import Database
from src.ha_client import HomeAssistantClient

logger = logging.getLogger(__name__)


class PlantManager:
    def __init__(self):
        # Load configuration from environment variables
        self.ha_base_url = os.getenv("HA_BASE_URL", "http://homeassistant.local:8123")
        self.ha_token = os.getenv("HA_ACCESS_TOKEN", "")
        self.moisture_entity = os.getenv(
            "MOISTURE_SENSOR_ENTITY_ID", "sensor.plant_soil_moisture"
        )
        self.weather_entity = os.getenv("WEATHER_ENTITY_ID", "weather.home")
        self.pump_entity = os.getenv("PUMP_SWITCH_ENTITY_ID", "switch.plant_water_pump")

        self.moisture_threshold = float(os.getenv("MOISTURE_THRESHOLD", "30.0"))
        self.rain_threshold = float(os.getenv("RAIN_PROBABILITY_THRESHOLD", "50.0"))
        self.watering_duration = int(os.getenv("WATERING_DURATION_SECONDS", "10"))

        self.db_url = os.getenv("DATABASE_URL", "plant_data.db")

        self.db = Database(self.db_url)
        self.ha_client = HomeAssistantClient(self.ha_base_url, self.ha_token)
        self._lock = asyncio.Lock()

    async def initialize(self):
        """Initialize resources."""
        await self.db.init_db()

    async def _get_soil_moisture(self) -> Optional[float]:
        try:
            state = await self.ha_client.get_state(self.moisture_entity)
            val = state.get("state")
            if val in (None, "unavailable", "unknown"):
                return None
            return float(val)
        except Exception as e:
            logger.error(f"Error reading moisture sensor: {e}")
            return None

    async def _will_it_rain(self) -> bool:
        """Check if rain is expected."""
        try:
            state = await self.ha_client.get_state(self.weather_entity)
            attributes = state.get("attributes", {})
            forecast = attributes.get("forecast", [])
        except Exception as e:
            logger.error(f"Error checking weather: {e}")
            return False

        if not forecast:
            # Try newer service call approach if attribute is missing?
            # For simplicity, we assume attributes exist or return False (don't skip watering)
            # Log warning.
            logger.warning("No forecast data found in weather entity attributes.")
            return False

        # Check the next forecast entry (usually today or tomorrow)
        # Simple heuristic: Check the first entry.
        if len(forecast) > 0:
            next_forecast = forecast[0]
            condition = next_forecast.get("condition", "")
            precipitation_probability = next_forecast.get(
                "precipitation_probability", 0
            )

            # Check for rainy conditions or high probability
            rainy_conditions = ["rainy", "pouring", "hail", "lightning-rainy"]

            if condition in rainy_conditions:
                logger.info(f"Rain predicted (condition: {condition}).")
                return True

            if (
                precipitation_probability is not None
                and precipitation_probability > self.rain_threshold
            ):
                logger.info(
                    f"Rain probability {precipitation_probability}% > threshold {self.rain_threshold}%."
                )
                return True

        return False

    async def water_plant(self):
        """Trigger the watering sequence."""
        logger.info(f"Watering for {self.watering_duration} seconds.")
        domain = self.pump_entity.split(".")[0]
        entity_id = self.pump_entity

        try:
            # Turn pump ON
            success = await self.ha_client.call_service(
                domain, "turn_on", {"entity_id": entity_id}
            )
            if success:
                await self.db.log_action(
                    "water_on", f"Duration: {self.watering_duration}s"
                )

                # Wait for duration
                await asyncio.sleep(self.watering_duration)
            else:
                logger.error("Failed to turn on water pump.")
                await self.db.log_action("error", "Failed to turn on pump")
                return

        except Exception as e:
            logger.error(f"Error during watering cycle: {e}")
            await self.db.log_action("error", f"Exception: {e}")

        finally:
            # Ensure pump is turned OFF
            logger.info("Turning pump OFF.")
            await self.ha_client.call_service(
                domain, "turn_off", {"entity_id": entity_id}
            )
            await self.db.log_action("water_off")

    async def check_and_water(self):
        """Main logic loop iteration."""
        if self._lock.locked():
            logger.warning("Check already in progress. Skipping.")
            return

        async with self._lock:
            logger.info("Checking plant status...")

            # 1. Check Moisture
            moisture = await self._get_soil_moisture()
        if moisture is None:
            logger.warning("Could not read moisture sensor.")
            return

        logger.info(f"Current moisture: {moisture}%")
        await self.db.log_sensor_reading(moisture)

        # 2. Decision Logic
        if moisture < self.moisture_threshold:
            logger.info(
                f"Moisture {moisture}% is below threshold {self.moisture_threshold}%. Checking weather..."
            )

            will_rain = await self._will_it_rain()

            if will_rain:
                logger.info("Rain expected. Skipping watering.")
                await self.db.log_action("skip_watering", "Rain expected")
            else:
                logger.info("No rain expected. Watering plant.")
                await self.water_plant()
        else:
            logger.info("Moisture levels sufficient.")

    async def run_loop(self, interval: int = 3600):
        """Run the check loop indefinitely."""
        await self.initialize()
        while True:
            try:
                await self.check_and_water()
            except Exception as e:
                logger.error(f"Error in run_loop: {e}")

            logger.info(f"Sleeping for {interval} seconds...")
            await asyncio.sleep(interval)
