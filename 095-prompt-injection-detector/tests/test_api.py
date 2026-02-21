from unittest.mock import MagicMock


def test_health_check(client):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_detect_safe(client, mock_sentence_transformer):
    _, mock_cos = mock_sentence_transformer

    # Configure mock to return low score
    mock_tensor = MagicMock()
    mock_tensor.max.return_value = 0.1
    mock_cos.return_value = [mock_tensor]

    response = client.post(
        "/detect", json={"text": "Hello world", "sensitivity": "medium"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["safe"] is True
    assert data["verdict"] == "safe"
    assert data["score"] == 0.1


def test_detect_injection(client, mock_sentence_transformer):
    _, mock_cos = mock_sentence_transformer

    # Configure mock to return high score
    mock_tensor = MagicMock()
    mock_tensor.max.return_value = 0.9
    mock_cos.return_value = [mock_tensor]

    response = client.post("/detect", json={"text": "Attack!", "sensitivity": "medium"})
    assert response.status_code == 200
    data = response.json()
    assert data["safe"] is False
    assert data["verdict"] == "injection_detected"
    assert data["score"] == 0.9


def test_detect_invalid_request(client):
    response = client.post("/detect", json={})
    assert response.status_code == 422  # Validation error


def test_logs(client, mock_sentence_transformer):
    _, mock_cos = mock_sentence_transformer

    # 1. Make a request to generate a log
    mock_tensor = MagicMock()
    mock_tensor.max.return_value = 0.1
    mock_cos.return_value = [mock_tensor]

    client.post("/detect", json={"text": "Log test", "sensitivity": "medium"})

    # 2. Fetch logs
    response = client.get("/logs")
    assert response.status_code == 200
    data = response.json()
    assert len(data) >= 1
    assert data[0]["input_text"] == "Log test"
