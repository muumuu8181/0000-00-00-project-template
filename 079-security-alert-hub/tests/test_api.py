import pytest
from datetime import datetime, timezone


@pytest.mark.asyncio
async def test_create_event_api(client):
    payload = {
        "event_type": "motion",
        "sensor_id": "sensor.living_room",
        "value": "detected",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
    response = await client.post("/api/events", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["sensor_id"] == "sensor.living_room"
    assert "severity" in data


@pytest.mark.asyncio
async def test_dashboard_api(client):
    response = await client.get("/")
    assert response.status_code == 200
    assert "Security Alert Hub" in response.text


@pytest.mark.asyncio
async def test_lovelace_api(client):
    # Create an event first so we have a sensor
    payload = {
        "event_type": "door",
        "sensor_id": "sensor.front_door",
        "value": "open",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
    await client.post("/api/events", json=payload)

    response = await client.get("/api/lovelace")
    assert response.status_code == 200
    assert "sensor.front_door" in response.text
    assert "type: vertical-stack" in response.text
