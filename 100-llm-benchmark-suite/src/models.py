from enum import Enum
from typing import Any

from pydantic import BaseModel, Field


class ScoringMethod(str, Enum):
    EXACT_MATCH = "exact_match"
    REGEX_MATCH = "regex_match"
    CONTAINS = "contains"
    XML_TAG_EXTRACTION = "xml_tag_extraction"
    # Future: LLM_JUDGE = "llm_judge"


class BenchmarkTask(BaseModel):
    """
    Represents a single task to be benchmarked.
    """

    id: str
    prompt: str
    expected_output: str
    scoring_method: ScoringMethod
    scoring_args: dict[str, Any] | None = Field(default_factory=dict)
    description: str | None = None


class ModelProvider(str, Enum):
    OPENAI = "openai"
    ANTHROPIC = "anthropic"
    GEMINI = "gemini"


class ModelConfig(BaseModel):
    """
    Configuration for a specific model run.
    """

    provider: ModelProvider
    model_name: str
    temperature: float = 0.0
    max_tokens: int | None = 1000
    api_key: str | None = None  # Generally loaded from env, but can be overridden


class BenchmarkResult(BaseModel):
    """
    The result of running a task against a model.
    """

    task_id: str
    config: ModelConfig
    raw_output: str
    latency_seconds: float
    input_tokens: int
    output_tokens: int
    total_cost: float
    score: float  # 0.0 to 1.0
    error: str | None = None
