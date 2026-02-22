import json
from typing import AsyncGenerator

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import TypeAdapter
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from src import crud, schemas
from src.broadcaster import broadcaster
from src.database import get_db

router = APIRouter(prefix="/configs", tags=["configs"])


@router.get("/{service}/{env}", response_model=schemas.ConfigResponse)
async def get_config(
    service: str, env: str, db: AsyncSession = Depends(get_db)
) -> schemas.ConfigResponse:
    """
    Get the latest configuration for a specific service and environment.

    Args:
        service: Service name.
        env: Environment name.
        db: Database session.

    Returns:
        The latest configuration version.
    """
    config = await crud.get_latest_config(db, service, env)
    if not config:
        raise HTTPException(status_code=404, detail="Config not found")
    return schemas.ConfigResponse.model_validate(config)


@router.post("/{service}/{env}", response_model=schemas.ConfigResponse)
async def create_config(
    service: str,
    env: str,
    config: schemas.ConfigCreate,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db),
) -> schemas.ConfigResponse:
    """
    Create a new configuration version.
    Automatically increments the version number.
    Triggers an SSE 'update' event to subscribers.

    Args:
        service: Service name.
        env: Environment name.
        config: Configuration payload.
        background_tasks: FastAPI background tasks.
        db: Database session.

    Returns:
        The newly created configuration version.

    Raises:
        HTTPException(409): If a version conflict occurs (race condition).
    """
    try:
        new_config = await crud.create_config(db, service, env, config.config_data)
    except IntegrityError:
        raise HTTPException(status_code=409, detail="Version conflict. Please retry.")

    # Notify subscribers
    message = json.dumps(
        {
            "event": "update",
            "service": service,
            "environment": env,
            "version": new_config.version,
            "config_data": new_config.config_data,
        }
    )
    background_tasks.add_task(
        broadcaster.broadcast, service, env, f"data: {message}\n\n"
    )

    return schemas.ConfigResponse.model_validate(new_config)


@router.get("/{service}/{env}/history", response_model=schemas.HistoryResponse)
async def get_history(
    service: str, env: str, db: AsyncSession = Depends(get_db)
) -> schemas.HistoryResponse:
    """
    Get the version history for a service and environment.

    Args:
        service: Service name.
        env: Environment name.
        db: Database session.

    Returns:
        List of configuration versions (history).
    """
    history = await crud.get_history(db, service, env)

    ta = TypeAdapter(list[schemas.ConfigResponse])
    history_responses = ta.validate_python(history)

    return schemas.HistoryResponse(
        service=service, environment=env, history=history_responses
    )


@router.post(
    "/{service}/{env}/rollback/{version}", response_model=schemas.ConfigResponse
)
async def rollback_config(
    service: str,
    env: str,
    version: int,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db),
) -> schemas.ConfigResponse:
    """
    Rollback to a specific version.
    Creates a new version containing the data from the target version.
    Triggers an SSE 'rollback' event to subscribers.

    Args:
        service: Service name.
        env: Environment name.
        version: Target version number to rollback to.
        background_tasks: FastAPI background tasks.
        db: Database session.

    Returns:
        The new configuration version.

    Raises:
        HTTPException(404): If the target version is not found.
        HTTPException(409): If a version conflict occurs.
    """
    try:
        new_config = await crud.rollback_config(db, service, env, version)
    except IntegrityError:
        raise HTTPException(status_code=409, detail="Version conflict. Please retry.")

    if not new_config:
        raise HTTPException(status_code=404, detail="Target version not found")

    # Notify subscribers
    message = json.dumps(
        {
            "event": "rollback",
            "service": service,
            "environment": env,
            "version": new_config.version,
            "config_data": new_config.config_data,
        }
    )
    background_tasks.add_task(
        broadcaster.broadcast, service, env, f"data: {message}\n\n"
    )

    return schemas.ConfigResponse.model_validate(new_config)


@router.get("/{service}/{env}/events")
async def sse_events(service: str, env: str) -> StreamingResponse:
    """
    Subscribe to real-time configuration updates via Server-Sent Events (SSE).

    Args:
        service: Service name.
        env: Environment name.

    Returns:
        A text/event-stream response.
    """

    async def event_generator() -> AsyncGenerator[str, None]:
        async for message in broadcaster.connect(service, env):
            yield message

    return StreamingResponse(event_generator(), media_type="text/event-stream")
