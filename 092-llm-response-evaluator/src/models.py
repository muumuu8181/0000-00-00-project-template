from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class RubricItem(BaseModel):
    name: str = Field(..., description="Name of the criteria (e.g., Faithfulness)")
    description: str = Field(..., description="Description of what constitutes a good score")
    weight: float = Field(default=1.0, description="Weight of this criteria in the final score")


class EvaluationRequest(BaseModel):
    input_text: str = Field(..., description="The user input prompt")
    response_text: str = Field(..., description="The LLM response to evaluate")
    model_name: str | None = Field(default="unknown", description="Name of the model that generated the response")
    rubric: list[RubricItem] = Field(default_factory=list, description="List of criteria to evaluate against")

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "input_text": "Explain quantum computing",
                "response_text": "Quantum computing uses qubits...",
                "rubric": [
                    {"name": "Accuracy", "description": "Is the information factually correct?", "weight": 1.0},
                    {"name": "Clarity", "description": "Is the explanation easy to understand?", "weight": 1.0},
                ],
            }
        }
    )


class EvaluationScore(BaseModel):
    criteria: str
    score: int = Field(..., ge=1, le=5, description="Score from 1 to 5")
    reasoning: str = Field(..., description="Explanation for the score")


class EvaluationResult(BaseModel):
    id: int | None = None
    timestamp: datetime = Field(default_factory=datetime.now)
    request: EvaluationRequest
    scores: list[EvaluationScore]
    overall_score: float = Field(..., description="Weighted average score")

    def to_json(self) -> str:
        return self.model_dump_json()


# Default Rubrics
DEFAULT_RUBRIC = [
    RubricItem(
        name="Faithfulness",
        description="Does the response faithfully follow the instructions and source material?",
    ),
    RubricItem(
        name="Coherence",
        description="Is the response logically structured and easy to follow?",
    ),
    RubricItem(
        name="Relevance",
        description="Is the response relevant to the user's query?",
    ),
    RubricItem(
        name="Helpfulness",
        description="Is the response helpful and does it solve the user's problem?",
    ),
]
