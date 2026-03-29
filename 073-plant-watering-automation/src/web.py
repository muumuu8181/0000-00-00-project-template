import asyncio
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request, BackgroundTasks
from fastapi.responses import HTMLResponse
from fastapi.templating import Jinja2Templates

from src.manager import PlantManager

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Global manager instance (will be initialized in lifespan)
manager: PlantManager = None  # type: ignore


@asynccontextmanager
async def lifespan(app: FastAPI):
    global manager
    manager = PlantManager()
    await manager.initialize()

    # Start the background loop
    # We run it in a way that doesn't block startup
    loop_task = asyncio.create_task(manager.run_loop())

    yield

    # Cancel the loop on shutdown
    loop_task.cancel()
    try:
        await loop_task
    except asyncio.CancelledError:
        pass


app = FastAPI(lifespan=lifespan)
templates = Jinja2Templates(directory="src/templates")

# Make templates directory path relative to this file or project root
# Using "src/templates" assumes running from project root (as per Makefile)


@app.get("/", response_class=HTMLResponse)
async def read_root(request: Request):
    global manager
    if not manager:
        return HTMLResponse("System starting up...", status_code=503)

    recent_actions = await manager.db.get_recent_actions(10)
    recent_readings = await manager.db.get_recent_readings(10)

    return templates.TemplateResponse(
        "index.html",
        {
            "request": request,
            "actions": recent_actions,
            "readings": recent_readings,
            "config": {
                "moisture_threshold": manager.moisture_threshold,
                "rain_threshold": manager.rain_threshold,
                "watering_duration": manager.watering_duration,
            },
        },
    )


@app.post("/trigger")
async def trigger_check(background_tasks: BackgroundTasks):
    """Manually trigger a check."""
    global manager
    if not manager:
        return {"status": "error", "message": "Manager not initialized"}

    # Run in background to avoid blocking response
    background_tasks.add_task(manager.check_and_water)
    return {"status": "success", "message": "Check triggered in background"}
