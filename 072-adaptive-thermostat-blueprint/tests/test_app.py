import pytest
from src.app import app


@pytest.fixture
def client():
    app.config["TESTING"] = True
    with app.test_client() as client:
        yield client


def test_index_route(client):
    response = client.get("/")
    assert response.status_code == 200
    assert b"Adaptive Thermostat Optimizer" in response.data


def test_optimize_route_valid_input(client):
    data = {
        "mode": "heating",
        "outdoor_temp": "5.0",
        "occupancy": "occupied",
        "price": "20.0",
    }
    response = client.post("/optimize", data=data)
    assert response.status_code == 200
    assert b"Optimal Setpoint" in response.data
    # 22 + 1 (cold) = 23.0
    assert b"23.0" in response.data


def test_optimize_route_invalid_input(client):
    data = {
        "mode": "heating",
        "outdoor_temp": "invalid",
        "occupancy": "occupied",
        "price": "20.0",
    }
    response = client.post("/optimize", data=data)
    # The app catches ValueError and returns "Invalid input", 400
    assert response.status_code == 400
    assert b"Invalid input" in response.data
