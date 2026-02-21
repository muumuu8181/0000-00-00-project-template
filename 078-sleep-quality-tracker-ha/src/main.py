import asyncio
import logging

from src.analyzer import SleepAnalyzer
from src.config import load_config
from src.ha_client import HomeAssistantClient
from src.sleep_provider import MockSleepProvider

# Configure logging
logging.basicConfig(
    level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)


async def run() -> None:
    try:
        # Load configuration
        config = load_config()
        logger.info("Configuration loaded successfully.")

        # Initialize clients
        ha_client = HomeAssistantClient(config["HA_URL"], config["HA_TOKEN"])
        # In real app, this might come from API or args
        sleep_provider = MockSleepProvider(score=75)

        # Check HA connection
        if not await ha_client.check_api():
            logger.error(
                "Failed to connect to Home Assistant API. Check URL and Token."
            )
            return

        logger.info("Connected to Home Assistant.")

        # Fetch sleep data
        logger.info("Fetching sleep data...")
        sleep_data = await sleep_provider.fetch_latest_sleep_data()

        if not sleep_data:
            logger.warning("No sleep data available.")
            return

        logger.info(f"Sleep Data Retrieved: Score={sleep_data.score}")

        # Analyze
        action = SleepAnalyzer.analyze(sleep_data)
        logger.info(f"Analysis Result: {action.message}")

        # Execute Actions
        tasks = []

        if action.scene_id:
            logger.info(f"Activating scene: {action.scene_id}")
            tasks.append(
                ha_client.call_service(
                    "scene", "turn_on", {"entity_id": action.scene_id}
                )
            )

        if action.light_brightness is not None:
            # Assuming a group or specific lights to control.
            # For demo, we use a placeholder entity.
            # In a real app, this entity would be configurable.
            target_light = "light.bedroom_main"
            logger.info(
                f"Setting {target_light} brightness to {action.light_brightness}"
            )
            tasks.append(
                ha_client.call_service(
                    "light",
                    "turn_on",
                    {
                        "entity_id": target_light,
                        "brightness": action.light_brightness,
                        "kelvin": action.light_color_temp,
                    },
                )
            )

        if action.thermostat_temperature is not None:
            target_climate = "climate.bedroom"
            logger.info(
                f"Setting {target_climate} temperature to "
                f"{action.thermostat_temperature}"
            )
            tasks.append(
                ha_client.call_service(
                    "climate",
                    "set_temperature",
                    {
                        "entity_id": target_climate,
                        "temperature": action.thermostat_temperature,
                    },
                )
            )

        if tasks:
            await asyncio.gather(*tasks)
            logger.info("All automation actions executed successfully.")
        else:
            logger.info("No actions to execute.")

    except Exception as e:
        logger.error(f"An error occurred: {e}", exc_info=True)
        # In a real app, we might want to retry or alert


if __name__ == "__main__":
    asyncio.run(run())
