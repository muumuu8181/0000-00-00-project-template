import asyncio
import logging
import os
import random

import jinja2
from aiohttp import web

from src.core import AirQualityAggregator, SensorData

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize Aggregator
aggregator = AirQualityAggregator()

# Template setup
template_loader = jinja2.FileSystemLoader(searchpath="./src/templates")
template_env = jinja2.Environment(loader=template_loader)


async def simulate_sensor_data(app: web.Application) -> None:
    """Periodically update the aggregator with random sensor data."""
    try:
        while True:
            # Simulate 3 sensors
            sensors = ["sensor_living_room", "sensor_bedroom", "sensor_kitchen"]
            for sensor in sensors:
                # Generate random variations
                # Sometimes spike PM2.5 or CO2 to trigger alerts
                if random.random() > 0.1:
                    pm25 = random.uniform(5, 40)
                else:
                    pm25 = random.uniform(40, 60)

                if random.random() > 0.1:
                    co2 = random.uniform(400, 1200)
                else:
                    co2 = random.uniform(1200, 2500)

                voc = random.uniform(100, 600)
                temp = random.uniform(18, 26)
                hum = random.uniform(30, 70)

                data = SensorData(
                    pm25=pm25,
                    co2=co2,
                    voc=voc,
                    temperature=temp,
                    humidity=hum,
                )
                aggregator.add_reading(sensor, data)

            logger.info("Updated sensor data")
            await asyncio.sleep(10)
    except asyncio.CancelledError:
        logger.info("Simulation task cancelled")


async def start_background_tasks(app: web.Application) -> None:
    app["sensor_sim_task"] = asyncio.create_task(simulate_sensor_data(app))


async def cleanup_background_tasks(app: web.Application) -> None:
    if "sensor_sim_task" in app:
        app["sensor_sim_task"].cancel()
        try:
            await app["sensor_sim_task"]
        except asyncio.CancelledError:
            pass


async def handle_index(request: web.Request) -> web.Response:
    status = aggregator.get_aggregated_status()
    template = template_env.get_template("index.html")

    html = template.render(
        health_level=status.health_level.value,
        avg_pm25=status.average_pm25,
        avg_co2=status.average_co2,
        avg_voc=status.average_voc,
        avg_temp=status.average_temperature,
        avg_hum=status.average_humidity,
        recommendations=status.recommendations,
        alerts=status.alerts,
    )
    return web.Response(text=html, content_type="text/html")


async def init_app() -> web.Application:
    app = web.Application()
    app.router.add_get("/", handle_index)
    app.on_startup.append(start_background_tasks)
    app.on_cleanup.append(cleanup_background_tasks)
    return app


def main() -> None:
    port = int(os.getenv("PORT", "8080"))
    web.run_app(init_app(), port=port)


if __name__ == "__main__":
    main()
