from datetime import datetime
from enum import Enum
from typing import Any, Dict, Optional

from pydantic import BaseModel, ConfigDict, Field


class Severity(str, Enum):
    INFO = "info"
    WARNING = "warning"
    CRITICAL = "critical"


class Alert(BaseModel):
    id: Optional[int] = Field(None, description="Database ID")
    timestamp: datetime = Field(
        default_factory=datetime.now, description="Event timestamp"
    )
    source: str = Field(..., description="Source of the alert (e.g., 'front_door_cam')")
    alert_type: str = Field(..., description="Type of alert (e.g., 'motion_detected')")
    severity: Severity = Field(default=Severity.INFO, description="Severity level")
    message: str = Field(..., description="Human readable message")
    metadata: Dict[str, Any] = Field(
        default_factory=dict, description="Additional context"
    )

    model_config = ConfigDict(from_attributes=True)
