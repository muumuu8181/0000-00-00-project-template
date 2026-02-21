import json
from unittest.mock import MagicMock

import pytest

from src.evaluator import Evaluator
from src.models import EvaluationRequest, EvaluationResult, RubricItem


def test_evaluate_success(mock_anthropic):
    # Setup mock
    mock_messages_create = mock_anthropic.messages.create
    mock_response = MagicMock()
    # Mock the response content structure
    content_block = MagicMock()
    content_block.type = "text"
    content_block.text = json.dumps(
        {
            "scores": [
                {"criteria": "Faithfulness", "score": 5, "reasoning": "Perfect match"},
                {"criteria": "Coherence", "score": 4, "reasoning": "Good flow"},
            ]
        }
    )
    mock_response.content = [content_block]
    mock_messages_create.return_value = mock_response

    # Initialize evaluator
    evaluator = Evaluator(api_key="test-key")
    rubric = [
        RubricItem(name="Faithfulness", description="Test 1", weight=1.0),
        RubricItem(name="Coherence", description="Test 2", weight=1.0),
    ]
    req = EvaluationRequest(input_text="Hi", response_text="Hello", rubric=rubric)

    # Run evaluation
    result = evaluator.evaluate(req)

    # Assertions
    assert isinstance(result, EvaluationResult)
    assert result.overall_score == 4.5  # (5+4)/2
    assert len(result.scores) == 2
    assert result.scores[0].criteria == "Faithfulness"
    assert result.scores[0].score == 5


def test_evaluate_json_error(mock_anthropic):
    # Setup mock to return invalid JSON
    mock_messages_create = mock_anthropic.messages.create
    mock_response = MagicMock()
    content_block = MagicMock()
    content_block.type = "text"
    content_block.text = "This is not JSON"
    mock_response.content = [content_block]
    mock_messages_create.return_value = mock_response

    evaluator = Evaluator(api_key="test-key")
    rubric = [RubricItem(name="Faithfulness", description="Test", weight=1.0)]
    req = EvaluationRequest(input_text="Hi", response_text="Hello", rubric=rubric)

    # Verify it raises ValueError (which wraps the JSON error)
    with pytest.raises(ValueError, match="Failed to parse LLM response as JSON"):
        evaluator.evaluate(req)


def test_evaluate_api_error(mock_anthropic):
    # Setup mock to raise an API error
    mock_messages_create = mock_anthropic.messages.create
    mock_messages_create.side_effect = Exception("API Error")

    evaluator = Evaluator(api_key="test-key")
    rubric = [RubricItem(name="Faithfulness", description="Test", weight=1.0)]
    req = EvaluationRequest(input_text="Hi", response_text="Hello", rubric=rubric)

    # Verify it raises RuntimeError
    with pytest.raises(RuntimeError, match="Evaluation failed: API Error"):
        evaluator.evaluate(req)
