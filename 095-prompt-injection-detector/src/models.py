from enum import Enum
from datetime import datetime
from typing import Dict, Any
from pydantic import BaseModel, Field, ConfigDict
from sqlalchemy import String, Float, DateTime, JSON, Integer
from sqlalchemy.sql import func
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class SensitivityLevel(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"


class CheckRequest(BaseModel):
    text: str = Field(..., description="The user prompt to analyze")
    sensitivity: SensitivityLevel = Field(
        default=SensitivityLevel.MEDIUM, description="Sensitivity level for detection"
    )


class CheckResponse(BaseModel):
    id: int
    text: str
    verdict: str
    score: float
    details: Dict[str, Any]
    timestamp: datetime

    model_config = ConfigDict(from_attributes=True)


class Base(DeclarativeBase):
    pass


class DetectionLog(Base):
    __tablename__ = "detection_logs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    text: Mapped[str] = mapped_column(String, index=True)
    verdict: Mapped[str] = mapped_column(String)
    score: Mapped[float] = mapped_column(Float)
    details: Mapped[Dict[str, Any]] = mapped_column(JSON)
    timestamp: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
