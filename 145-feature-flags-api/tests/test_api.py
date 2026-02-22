from fastapi.testclient import TestClient


def test_create_and_get_flag(client: TestClient):
    payload = {
        "name": "new_feature",
        "description": "A new feature",
        "is_enabled": True,
        "rollout_percentage": 100,
    }
    response = client.post("/flags/", json=payload)
    assert response.status_code == 201
    data = response.json()
    assert data["name"] == "new_feature"
    assert data["id"] is not None

    response = client.get("/flags/new_feature")
    assert response.status_code == 200
    assert response.json()["name"] == "new_feature"


def test_evaluate_disabled_flag(client: TestClient):
    payload = {"name": "disabled_feature", "is_enabled": False}
    client.post("/flags/", json=payload)

    eval_payload = {"user_id": "user1"}
    response = client.post("/flags/disabled_feature/evaluate", json=eval_payload)
    assert response.status_code == 200
    data = response.json()
    assert data["is_enabled"] is False
    assert "disabled" in data["reason"].lower()


def test_user_override(client: TestClient):
    payload = {
        "name": "override_feature",
        "is_enabled": True,
        "user_overrides": [
            {"user_id": "user_blocked", "value": False},
            {"user_id": "user_allowed", "value": True},
        ],
    }
    client.post("/flags/", json=payload)

    # Blocked user
    response = client.post(
        "/flags/override_feature/evaluate", json={"user_id": "user_blocked"}
    )
    assert response.json()["is_enabled"] is False
    assert "override" in response.json()["reason"].lower()

    # Allowed user
    response = client.post(
        "/flags/override_feature/evaluate", json={"user_id": "user_allowed"}
    )
    assert response.json()["is_enabled"] is True


def test_targeting_rule(client: TestClient):
    payload = {
        "name": "targeted_feature",
        "is_enabled": True,
        "rollout_percentage": 0,
        "targeting_rules": [{"attribute": "country", "operator": "eq", "value": "US"}],
    }
    client.post("/flags/", json=payload)

    # Match
    response = client.post(
        "/flags/targeted_feature/evaluate",
        json={"user_id": "u1", "attributes": {"country": "US"}},
    )
    assert response.json()["is_enabled"] is True
    assert "rule" in response.json()["reason"].lower()

    # No match
    response = client.post(
        "/flags/targeted_feature/evaluate",
        json={"user_id": "u1", "attributes": {"country": "CA"}},
    )
    assert response.json()["is_enabled"] is False


def test_rollout_percentage(client: TestClient):
    payload = {
        "name": "rollout_feature",
        "is_enabled": True,
        "rollout_percentage": 50,
    }
    client.post("/flags/", json=payload)

    response1 = client.post(
        "/flags/rollout_feature/evaluate", json={"user_id": "user1"}
    )
    result1 = response1.json()["is_enabled"]

    response2 = client.post(
        "/flags/rollout_feature/evaluate", json={"user_id": "user1"}
    )
    assert response2.json()["is_enabled"] == result1


def test_evaluate_nonexistent_flag(client: TestClient):
    response = client.post("/flags/nonexistent/evaluate", json={"user_id": "u1"})
    assert response.status_code == 200
    assert response.json()["is_enabled"] is False
    assert "not found" in response.json()["reason"].lower()
