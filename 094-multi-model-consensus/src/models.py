from dataclasses import dataclass
from typing import Optional


@dataclass(frozen=True)
class LLMResponse:
    provider: str
    content: str
    latency: float
    cost: float
    error: Optional[str] = None
