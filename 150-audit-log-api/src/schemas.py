from datetime import datetime
from typing import Optional, Dict, Any
from pydantic import BaseModel, ConfigDict, Field


class LogBase(BaseModel):
    actor: str = Field(
        ..., min_length=1, description="The entity performing the action"
    )
    action: str = Field(..., min_length=1, description="The action performed")
    resource: str = Field(..., min_length=1, description="The target resource")
    details: Optional[Dict[str, Any]] = Field(
        default=None, description="Additional JSON details"
    )


class CreateLog(LogBase):
    pass


class LogResponse(LogBase):
    id: int
    timestamp: datetime
    previous_hash: str
    current_hash: str

    model_config = ConfigDict(from_attributes=True)


class LogFilter(BaseModel):
    actor: Optional[str] = None
    resource: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
