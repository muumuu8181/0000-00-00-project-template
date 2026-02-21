import logging
from contextlib import asynccontextmanager
from typing import AsyncGenerator, Dict, List, Optional, Union

from fastapi import Depends, FastAPI, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from src.config import get_settings
from src.database import Base, engine, get_db
from src.detector import InjectionDetector
from src.models import DetectionLog
from src.schemas import DetectionRequest, DetectionResponse, LogResponse

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger(__name__)

settings = get_settings()
detector: Optional[InjectionDetector] = None


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    # Startup
    logger.info("Initializing Database...")
    Base.metadata.create_all(bind=engine)

    logger.info("Initializing Injection Detector...")
    global detector
    try:
        detector = InjectionDetector(settings)
        # Pre-load model to avoid latency on first request
        # Note: This blocks the event loop briefly, which is acceptable for startup
        detector.semantic_detector.load_model()
    except Exception as e:
        logger.error(f"Failed to initialize detector: {e}")
        # In production, we might want to fail hard,
        # but for development/testing we log it.
        pass

    yield

    # Shutdown
    logger.info("Shutting down...")


app = FastAPI(
    title="Prompt Injection Detector",
    description="API to detect prompt injection attempts.",
    version="0.1.0",
    lifespan=lifespan,
)


@app.get("/health")
def health_check() -> Dict[str, Union[str, bool]]:
    loaded = False
    if (
        detector
        and detector.semantic_detector
        and detector.semantic_detector.model is not None
    ):
        loaded = True
    return {"status": "ok", "model_loaded": loaded}


@app.post("/detect", response_model=DetectionResponse)
def detect_injection(
    request: DetectionRequest, db: Session = Depends(get_db)
) -> DetectionResponse:
    global detector
    if detector is None:
        # Fallback if startup failed or not run yet
        detector = InjectionDetector(settings)

    try:
        # Use a specific sensitivity from request or default
        sensitivity = request.sensitivity

        is_safe, score, verdict, details = detector.analyze(request.text, sensitivity)

        # Log to DB
        log_entry = DetectionLog(
            input_text=request.text,
            is_safe=is_safe,
            score=score,
            verdict=verdict,
            sensitivity=sensitivity,
            strategy=details.strategy,
            model_version=settings.MODEL_NAME,
        )
        db.add(log_entry)
        db.commit()
        db.refresh(log_entry)

        return DetectionResponse(
            safe=is_safe, score=score, verdict=verdict, details=details
        )
    except Exception as e:
        logger.error(f"Error processing request: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e)) from e


@app.get("/logs", response_model=List[LogResponse])
def get_logs(limit: int = 10, db: Session = Depends(get_db)) -> List[DetectionLog]:
    stmt = select(DetectionLog).order_by(DetectionLog.timestamp.desc()).limit(limit)
    logs = db.execute(stmt).scalars().all()
    # Pydantic will validate standard list of ORM objects via from_attributes=True
    return list(logs)
