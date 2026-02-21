import json
from unittest.mock import MagicMock


def test_health(client):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_evaluate_endpoint(client, mock_anthropic, temp_db, mocker):
    # Mock the DB used by the app to use our temp_db
    mocker.patch("src.main.db", temp_db)

    # Mock LLM response
    mock_messages_create = mock_anthropic.messages.create
    content_block = MagicMock()
    content_block.type = "text"
    content_block.text = json.dumps({"scores": [{"criteria": "Faithfulness", "score": 5, "reasoning": "Good"}]})
    mock_response = MagicMock()
    mock_response.content = [content_block]
    mock_messages_create.return_value = mock_response

    payload = {
        "input_text": "Q",
        "response_text": "A",
        "rubric": [{"name": "Faithfulness", "description": "D", "weight": 1.0}],
    }

    response = client.post("/evaluate", json=payload)

    assert response.status_code == 200
    data = response.json()
    assert data["overall_score"] == 5.0
    assert data["scores"][0]["score"] == 5
    assert "id" in data
    assert data["id"] is not None


def test_history_endpoint(client, temp_db, mocker):
    mocker.patch("src.main.db", temp_db)

    # Seed DB manually
    from src.models import EvaluationRequest, EvaluationResult

    req = EvaluationRequest(input_text="test", response_text="resp", rubric=[])
    res = EvaluationResult(request=req, scores=[], overall_score=3.5)
    temp_db.add_evaluation(res)

    response = client.get("/history")
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 1
    assert data[0]["overall_score"] == 3.5
