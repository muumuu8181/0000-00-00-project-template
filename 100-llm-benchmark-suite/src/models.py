from enum import Enum
from typing import Optional

from pydantic import BaseModel


class ScoringMethod(str, Enum):
    EXACT = "exact"
    CONTAINS = "contains"
    REGEX = "regex"
    CUSTOM = "custom"


class BenchmarkTask(BaseModel):
    id: str
    prompt: str
    expected_output: str
    scoring_method: ScoringMethod = ScoringMethod.EXACT
    regex_pattern: Optional[str] = None
    description: Optional[str] = None


class ModelConfig(BaseModel):
    provider: str
    model_name: str
    temperature: float = 0.7
    max_tokens: int = 1000
    api_key: Optional[str] = None


class BenchmarkResult(BaseModel):
    task_id: str
    model_name: str
    response_text: str
    latency_seconds: float
    input_tokens: int
    output_tokens: int
    cost_usd: float
    score: float  # 0.0 to 1.0
    error: Optional[str] = None
