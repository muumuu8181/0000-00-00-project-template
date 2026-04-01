def test_dashboard_empty(client):
    response = client.get("/")
    assert response.status_code == 200
    assert b"No alerts recorded yet" in response.data


def test_create_alert_valid(client):
    payload = {
        "source": "api_test",
        "alert_type": "motion",
        "message": "API Motion detected",
        "severity": "info",
    }
    response = client.post("/api/alerts", json=payload)
    assert response.status_code == 201
    assert response.json["status"] == "saved"
    assert response.json["id"] is not None


def test_dashboard_with_alert(client):
    # Create alert first
    payload = {
        "source": "api_test_dash",
        "alert_type": "motion",
        "message": "Dash Motion",
        "severity": "warning",
    }
    client.post("/api/alerts", json=payload)

    response = client.get("/")
    assert response.status_code == 200
    assert b"Dash Motion" in response.data
    assert b"WARNING" in response.data


def test_create_alert_duplicate(client):
    payload = {
        "source": "api_dup",
        "alert_type": "motion",
        "message": "Dup Motion",
        "severity": "info",
    }
    # First
    response = client.post("/api/alerts", json=payload)
    assert response.status_code == 201

    # Second (should be duplicate)
    response = client.post("/api/alerts", json=payload)
    assert response.status_code == 200
    assert response.json["status"] == "duplicate"


def test_create_alert_missing_fields(client):
    payload = {
        "source": "missing"
        # missing alert_type, message
    }
    response = client.post("/api/alerts", json=payload)
    assert response.status_code == 422
    assert "validation error" in str(response.json).lower() or "error" in response.json


def test_create_alert_invalid_severity(client):
    payload = {
        "source": "invalid_sev",
        "alert_type": "test",
        "message": "Test",
        "severity": "EXTREME",  # invalid
    }
    response = client.post("/api/alerts", json=payload)
    assert response.status_code == 422
