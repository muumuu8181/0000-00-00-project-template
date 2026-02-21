from dataclasses import dataclass, field
from typing import Any, Dict, Optional


@dataclass
class Intent:
    name: str
    slots: Dict[str, Any] = field(default_factory=dict)
    confidence: float = 0.0


@dataclass
class ExecutionResult:
    success: bool
    message: str
    data: Optional[Dict[str, Any]] = None
