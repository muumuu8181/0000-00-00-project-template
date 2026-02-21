import asyncio
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, BackgroundTasks, HTTPException
from fastapi.responses import HTMLResponse
from starlette.concurrency import run_in_threadpool

from .clients import HomeAssistantClient, WeatherClient
from .config import settings
from .database import DatabaseManager
from .manager import WateringManager
from .models import PlantStatus

# Setup logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger(__name__)

# Initialize dependencies
db_manager = DatabaseManager(settings.DATABASE_URL)
ha_client = HomeAssistantClient(settings.HA_BASE_URL, settings.HA_ACCESS_TOKEN)
weather_client = WeatherClient()
manager = WateringManager(db_manager, ha_client, weather_client)

# Global status for UI
latest_status: PlantStatus | None = None


async def periodic_check():
    """Background task to run check_and_water periodically."""
    global latest_status
    while True:
        try:
            logger.info("Running periodic check...")
            # Run sync function in threadpool
            status = await run_in_threadpool(manager.check_and_water)
            latest_status = status
            logger.info(f"Check complete. Status: {status.message}")
        except Exception as e:
            logger.error(f"Error in periodic check: {e}")

        # Sleep for 1 hour (3600 seconds) or configure via env
        # For demo purposes, maybe shorter? Let's say 1 hour.
        await asyncio.sleep(3600)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    db_manager.init_db()
    task = asyncio.create_task(periodic_check())
    yield
    # Shutdown
    task.cancel()
    try:
        await task
    except asyncio.CancelledError:
        pass


app = FastAPI(title="Plant Watering Automation", lifespan=lifespan)


@app.get("/", response_class=HTMLResponse)
async def index():
    global latest_status

    # If no status yet, try to get one quickly (or show loading)
    if latest_status is None:
        status_html = "<p>Loading status...</p>"
    else:
        last_watered_str = (
            latest_status.last_watered.strftime("%Y-%m-%d %H:%M:%S")
            if latest_status.last_watered
            else "Never"
        )
        status_html = f"""
        <div class="card">
            <h2>Current Status</h2>
            <p><strong>Moisture:</strong> {latest_status.current_moisture}%</p>
            <p><strong>Raining:</strong> {"Yes" if latest_status.is_raining else "No"}</p>
            <p><strong>Needs Water:</strong> {"Yes" if latest_status.needs_water else "No"}</p>
            <p><strong>Last Watered:</strong> {last_watered_str}</p>
            <p><strong>Message:</strong> {latest_status.message}</p>
        </div>
        """

    # Fetch history
    history = await run_in_threadpool(db_manager.get_history, limit=10)
    history_rows = ""
    for event in history:
        history_rows += f"""
        <tr>
            <td>{event.timestamp.strftime("%Y-%m-%d %H:%M:%S")}</td>
            <td>{event.duration_seconds}s</td>
            <td>{event.moisture_before}%</td>
            <td>{event.weather_condition}</td>
            <td>{"Success" if event.success else "Failed"}</td>
            <td>{event.message}</td>
        </tr>
        """

    html_content = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <title>Plant Watering Automation</title>
        <style>
            body {{ font-family: sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; }}
            .card {{ border: 1px solid #ccc; padding: 15px; border-radius: 5px; background-color: #f9f9f9; }}
            table {{ width: 100%; border-collapse: collapse; margin-top: 20px; }}
            th, td {{ border: 1px solid #ddd; padding: 8px; text-align: left; }}
            th {{ background-color: #f2f2f2; }}
            button {{ padding: 10px 20px; background-color: #007bff; color: white; border: none; border-radius: 5px; cursor: pointer; }}
            button:hover {{ background-color: #0056b3; }}
        </style>
    </head>
    <body>
        <h1>Plant Watering Dashboard</h1>

        {status_html}

        <div style="margin-top: 20px;">
            <form action="/check" method="post">
                <button type="submit">Run Check Now</button>
            </form>
        </div>

        <h2>History</h2>
        <table>
            <tr>
                <th>Time</th>
                <th>Duration</th>
                <th>Moisture Before</th>
                <th>Weather</th>
                <th>Status</th>
                <th>Message</th>
            </tr>
            {history_rows}
        </table>
    </body>
    </html>
    """
    return html_content


@app.post("/check")
async def trigger_check(background_tasks: BackgroundTasks):
    """Manually trigger a check."""
    # We can run it in background or await it.
    # Let's await it to update status immediately for the user.
    global latest_status
    try:
        status = await run_in_threadpool(manager.check_and_water)
        latest_status = status
        return {"status": "Check completed", "result": status}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000)
