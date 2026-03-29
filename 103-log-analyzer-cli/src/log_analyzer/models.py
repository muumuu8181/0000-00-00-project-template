from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


class LogEntry(BaseModel):
    """
    Represents a single parsed log entry.
    """

    timestamp: datetime
    method: str
    path: str
    status_code: int = Field(ge=100, le=599)
    response_size: int = Field(ge=0)
    response_time: Optional[float] = Field(
        default=None, ge=0, description="Response time in milliseconds"
    )

    model_config = ConfigDict(frozen=True)
