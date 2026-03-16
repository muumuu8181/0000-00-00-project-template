from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, Field


class DetectionRequest(BaseModel):
    text: str = Field(..., min_length=1, description="The user input text to analyze.")
    sensitivity: Literal["low", "medium", "high"] = Field(
        default="medium",
        description="The sensitivity level for detection. 'High' is stricter.",
    )


class DetectionDetails(BaseModel):
    strategy: Optional[Literal["regex", "semantic"]] = None
    pattern: Optional[str] = None
    semantic_score: Optional[float] = None
    threshold: Optional[float] = None
    score: Optional[float] = None


class DetectionResponse(BaseModel):
    safe: bool
    score: float = Field(
        ..., description="Risk score between 0.0 (safe) and 1.0 (unsafe)."
    )
    verdict: str = Field(
        ..., description="Result, e.g., 'safe' or 'injection_detected'."
    )
    details: DetectionDetails


class LogResponse(BaseModel):
    id: int
    timestamp: datetime
    input_text: str
    is_safe: bool
    score: float
    verdict: str
    sensitivity: str
    strategy: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)
