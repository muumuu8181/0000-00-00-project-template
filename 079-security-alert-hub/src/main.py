from contextlib import asynccontextmanager
from fastapi import FastAPI, Depends, Request
from fastapi.responses import HTMLResponse, PlainTextResponse
from fastapi.templating import Jinja2Templates
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from src.database import get_db, init_db
from src.models import EventCreate, EventResponse, DBEvent
from src.logic import process_event
from src.lovelace import generate_lovelace_yaml


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await init_db()
    yield
    # Shutdown


app = FastAPI(title="Security Alert Hub", lifespan=lifespan)

# Use relative path suitable for running from project root
templates = Jinja2Templates(directory="src/templates")


@app.post("/api/events", response_model=EventResponse)
async def create_event(event: EventCreate, db: AsyncSession = Depends(get_db)):
    """
    Endpoint for Home Assistant to push events.
    """
    db_event = await process_event(db, event)
    return db_event


@app.get("/", response_class=HTMLResponse)
async def dashboard(request: Request, db: AsyncSession = Depends(get_db)):
    """
    Timeline dashboard.
    """
    # Order by timestamp descending
    query = select(DBEvent).order_by(DBEvent.timestamp.desc()).limit(50)
    result = await db.execute(query)
    events = result.scalars().all()

    return templates.TemplateResponse(
        request=request, name="index.html", context={"events": events}
    )


@app.get("/api/lovelace", response_class=PlainTextResponse)
async def get_lovelace_config(db: AsyncSession = Depends(get_db)):
    """
    Returns generated Lovelace YAML configuration.
    """
    # Just grab unique sensor IDs for now
    query = select(DBEvent.sensor_id).distinct()
    result = await db.execute(query)
    sensors = result.scalars().all()

    yaml_config = generate_lovelace_yaml(sensors)
    return yaml_config
