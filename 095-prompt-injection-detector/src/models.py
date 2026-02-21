from datetime import datetime

from sqlalchemy import Boolean, DateTime, Float, String, Text
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy.sql import func

from src.database import Base


class DetectionLog(Base):
    __tablename__ = "detection_logs"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    timestamp: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    input_text: Mapped[str] = mapped_column(Text)
    is_safe: Mapped[bool] = mapped_column(Boolean)
    score: Mapped[float] = mapped_column(Float)

    # e.g. "safe", "injection_detected"
    verdict: Mapped[str] = mapped_column(String(50))
    # "low", "medium", "high"
    sensitivity: Mapped[str] = mapped_column(String(20))
    # "regex", "semantic", or None
    strategy: Mapped[str] = mapped_column(String(50), nullable=True)

    model_version: Mapped[str] = mapped_column(String(50), nullable=True)

    def __repr__(self) -> str:
        return (
            f"<DetectionLog(id={self.id}, safe={self.is_safe}, "
            f"verdict='{self.verdict}')>"
        )
