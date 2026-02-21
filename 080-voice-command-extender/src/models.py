from enum import Enum
from typing import Any, Dict, Optional
from pydantic import BaseModel, Field


class IntentType(str, Enum):
    """Enumeration of supported intent types."""

    CHECK_POWER_USAGE = "CHECK_POWER_USAGE"
    SET_REMINDER = "SET_REMINDER"
    UNKNOWN = "UNKNOWN"


class Intent(BaseModel):
    """Represents a recognized intent with parameters."""

    intent_type: IntentType
    confidence: float = Field(..., ge=0.0, le=1.0)
    parameters: Dict[str, Any] = Field(default_factory=dict)
    description: Optional[str] = None


class RecognitionResult(BaseModel):
    """The full result of an intent recognition process."""

    raw_text: str
    source: str  # e.g., "regex", "llm", "fallback"
    intent: Intent
    processing_time_ms: float = 0.0
