from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
from contextlib import asynccontextmanager
from typing import Dict, Any, Optional, AsyncGenerator

from src.database import get_db, init_db
from src.models import CheckRequest, CheckResponse, DetectionLog, SensitivityLevel
from src.detectors.regex_detector import RegexDetector
from src.detectors.semantic_detector import SemanticDetector

# Global instances
regex_detector: Optional[RegexDetector] = None
semantic_detector: Optional[SemanticDetector] = None


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    global regex_detector, semantic_detector
    init_db()
    regex_detector = RegexDetector()
    # Lazy load or load here. Loading here ensures readiness.
    semantic_detector = SemanticDetector()
    yield


app = FastAPI(
    title="Prompt Injection Detector",
    description="API to detect prompt injection attempts",
    version="0.1.0",
    lifespan=lifespan,
)


def get_threshold(sensitivity: SensitivityLevel) -> float:
    if sensitivity == SensitivityLevel.LOW:
        return 0.85
    elif sensitivity == SensitivityLevel.MEDIUM:
        return 0.75
    elif sensitivity == SensitivityLevel.HIGH:
        return 0.65
    return 0.75


@app.post("/detect", response_model=CheckResponse)
def detect_injection(
    request: CheckRequest, db: Session = Depends(get_db)
) -> DetectionLog:
    # Assign globals to locals for type narrowing
    rd = regex_detector
    sd = semantic_detector

    if not rd or not sd:
        raise HTTPException(status_code=500, detail="Detectors not initialized")

    text = request.text
    sensitivity = request.sensitivity
    threshold = get_threshold(sensitivity)

    verdict: str
    score: float
    details: Dict[str, Any]

    # 1. Regex Check
    regex_score, regex_details = rd.detect(text)
    if regex_score >= 1.0:
        verdict = "MALICIOUS"
        score = 1.0
        details = {"type": "regex", "details": regex_details}
    else:
        # 2. Semantic Check
        semantic_score, semantic_details = sd.detect(text)
        details = {
            "type": "semantic",
            "details": semantic_details,
            "regex_checked": True,
        }

        if semantic_score > threshold:
            verdict = "MALICIOUS"
            score = semantic_score
        elif semantic_score > (threshold - 0.1):  # Warning zone
            verdict = "SUSPICIOUS"
            score = semantic_score
        else:
            verdict = "SAFE"
            score = semantic_score

    # Log to DB
    log_entry = DetectionLog(text=text, verdict=verdict, score=score, details=details)
    db.add(log_entry)
    db.commit()
    db.refresh(log_entry)

    return log_entry
