from fastapi import FastAPI

from .database import init_db
from .routers import router as flags_router

app = FastAPI(
    title="Feature Flags API",
    description=(
        "A simple feature flag service with percentage rollouts and user targeting."
    ),
    version="0.1.0",
)


@app.on_event("startup")
def on_startup() -> None:
    init_db()


app.include_router(flags_router)


@app.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "ok"}
