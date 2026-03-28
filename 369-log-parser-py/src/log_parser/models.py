from dataclasses import dataclass, field
from datetime import datetime
from typing import Any, Dict, Optional


@dataclass
class LogEntry:
    """
    Represents a single parsed log entry.
    """

    timestamp: Optional[datetime]
    level: Optional[str]
    message: str
    raw: str
    extra: Dict[str, Any] = field(default_factory=dict)
    source: Optional[str] = None
