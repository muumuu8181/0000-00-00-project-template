from contextlib import asynccontextmanager
from typing import AsyncGenerator

from fastapi import FastAPI

from src.database import init_db
from src.routers import configs


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    await init_db()
    yield


app = FastAPI(
    title="Config Server API",
    description="Centralized config server for microservices with SSE support",
    version="0.1.0",
    lifespan=lifespan,
)

app.include_router(configs.router)


@app.get("/")
def read_root() -> dict[str, str]:
    return {"message": "Welcome to Config Server API"}
