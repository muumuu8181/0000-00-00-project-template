from datetime import datetime, timezone
from enum import Enum
from typing import Optional
from pydantic import BaseModel, ConfigDict
from sqlalchemy import String, DateTime, Boolean
from sqlalchemy.orm import Mapped, mapped_column

from src.database import Base


class Severity(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


class EventType(str, Enum):
    MOTION = "motion"
    DOOR = "door"
    CAMERA = "camera"
    UNKNOWN = "unknown"


# SQLAlchemy Model
class DBEvent(Base):
    __tablename__ = "events"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    event_type: Mapped[str] = mapped_column(String, index=True)
    sensor_id: Mapped[str] = mapped_column(String, index=True)
    value: Mapped[str] = mapped_column(String)  # e.g. "on", "open", "person_detected"
    severity: Mapped[str] = mapped_column(String, default="low")
    timestamp: Mapped[datetime] = mapped_column(
        DateTime, default=lambda: datetime.now(timezone.utc)
    )
    processed: Mapped[bool] = mapped_column(Boolean, default=False)


# Pydantic Models
class EventBase(BaseModel):
    event_type: EventType
    sensor_id: str
    value: str
    timestamp: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class EventCreate(EventBase):
    pass


class EventResponse(EventBase):
    id: int
    severity: Severity
    processed: bool
    timestamp: datetime
