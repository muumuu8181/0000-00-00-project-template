from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from redis import Redis
from sqlalchemy.orm import Session

from ..database import get_db
from ..dependencies import get_redis
from ..schemas import (
    EvaluationRequest,
    EvaluationResponse,
    FeatureFlagCreate,
    FeatureFlagRead,
)
from ..services import FeatureFlagService

router = APIRouter(prefix="/flags", tags=["flags"])


def get_service(
    db: Session = Depends(get_db),
    redis: Redis = Depends(get_redis),  # type: ignore[type-arg]
) -> FeatureFlagService:
    return FeatureFlagService(db, redis)


@router.post("/", response_model=FeatureFlagRead, status_code=status.HTTP_201_CREATED)
def create_flag(
    flag: FeatureFlagCreate,
    service: FeatureFlagService = Depends(get_service),
) -> FeatureFlagRead:
    """
    Create a new feature flag.

    Args:
        flag (FeatureFlagCreate): The feature flag configuration.
        service (FeatureFlagService): The business logic service.

    Returns:
        FeatureFlagRead: The created feature flag.
    """
    try:
        return service.create_flag(flag)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/{name}", response_model=FeatureFlagRead)
def get_flag(
    name: str,
    service: FeatureFlagService = Depends(get_service),
) -> FeatureFlagRead:
    """
    Get a feature flag by name.

    Args:
        name (str): The name of the feature flag.
        service (FeatureFlagService): The business logic service.

    Returns:
        FeatureFlagRead: The requested feature flag.
    """
    flag = service.get_flag(name)
    if not flag:
        raise HTTPException(status_code=404, detail="Flag not found")
    return flag


@router.post("/{name}/evaluate", response_model=EvaluationResponse)
def evaluate_flag(
    name: str,
    request: EvaluationRequest,
    service: FeatureFlagService = Depends(get_service),
) -> EvaluationResponse:
    """
    Evaluate a feature flag for a given user context.

    Args:
        name (str): The name of the feature flag.
        request (EvaluationRequest): The user context (ID, attributes).
        service (FeatureFlagService): The business logic service.

    Returns:
        EvaluationResponse: The evaluation result (enabled/disabled, reason).
    """
    try:
        return service.evaluate(name, request)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
