from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from .database import engine, Base
from .router import router
import os

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Grocery Reminder Automation")

app.include_router(router, prefix="/api")

# Serve static files
# Ensure the directory exists relative to this file
static_dir = os.path.join(os.path.dirname(__file__), "static")
if not os.path.exists(static_dir):
    os.makedirs(static_dir)

app.mount("/", StaticFiles(directory=static_dir, html=True), name="static")


@app.get("/health")
def health_check():
    return {"status": "ok"}
