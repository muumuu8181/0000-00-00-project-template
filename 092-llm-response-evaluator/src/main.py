import os

from fastapi import FastAPI, HTTPException

from .db import db
from .evaluator import Evaluator
from .models import DEFAULT_RUBRIC, EvaluationRequest, EvaluationResult

app = FastAPI(
    title="LLM Response Evaluator",
    description="API for evaluating LLM responses using Anthropic Claude",
    version="1.0.0",
)


def get_evaluator() -> Evaluator:
    try:
        return Evaluator()
    except Exception:
        # In a real app, we might handle this differently
        # For now, if API key is missing, Evaluator init might be fine but evaluate calls fail
        return Evaluator(api_key="dummy") if not os.getenv("ANTHROPIC_API_KEY") else Evaluator()


@app.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/evaluate", response_model=EvaluationResult)
def evaluate_response(request: EvaluationRequest) -> EvaluationResult:
    """
    Evaluate a response based on the provided input and rubric.
    If no rubric is provided, uses the default rubric.
    """
    if not request.rubric:
        request.rubric = DEFAULT_RUBRIC

    evaluator = get_evaluator()
    if not evaluator.client and not os.getenv("ANTHROPIC_API_KEY"):
        raise HTTPException(status_code=500, detail="ANTHROPIC_API_KEY not configured")

    try:
        result = evaluator.evaluate(request)
        # Store in DB
        eval_id = db.add_evaluation(result)
        result.id = eval_id
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/history", response_model=list[EvaluationResult])
def get_history(limit: int = 10, offset: int = 0) -> list[EvaluationResult]:
    """
    Retrieve evaluation history.
    """
    return db.get_evaluations(limit=limit, offset=offset)


@app.get("/history/{eval_id}", response_model=EvaluationResult)
def get_evaluation_detail(eval_id: int) -> EvaluationResult:
    """
    Retrieve a specific evaluation by ID.
    """
    result = db.get_evaluation(eval_id)
    if not result:
        raise HTTPException(status_code=404, detail="Evaluation not found")
    return result
