from fastapi.testclient import TestClient


def test_create_item(client: TestClient):
    response = client.post(
        "/api/items",
        json={
            "name": "Milk",
            "quantity": 1.0,
            "min_threshold": 2.0,
            "nfc_tag_id": "12345",
        },
    )
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "Milk"
    assert data["quantity"] == 1.0
    assert "id" in data


def test_read_items(client: TestClient):
    client.post(
        "/api/items",
        json={"name": "Bread", "quantity": 5.0},
    )
    response = client.get("/api/items")
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 1
    assert data[0]["name"] == "Bread"


def test_update_item(client: TestClient):
    response = client.post(
        "/api/items",
        json={"name": "Rice", "quantity": 10.0},
    )
    item_id = response.json()["id"]

    response = client.put(
        f"/api/items/{item_id}",
        json={"quantity": 8.0},
    )
    assert response.status_code == 200
    assert response.json()["quantity"] == 8.0


def test_delete_item(client: TestClient):
    response = client.post(
        "/api/items",
        json={"name": "Apple", "quantity": 10.0},
    )
    item_id = response.json()["id"]

    response = client.delete(f"/api/items/{item_id}")
    assert response.status_code == 200

    response = client.get(f"/api/items/{item_id}")
    assert response.status_code == 404


def test_scan_increment(client: TestClient):
    client.post(
        "/api/items",
        json={"name": "Water", "quantity": 5.0, "nfc_tag_id": "tag_001"},
    )

    response = client.post(
        "/api/scan",
        json={"nfc_tag_id": "tag_001", "action": "increment"},
    )
    assert response.status_code == 200
    assert response.json()["new_quantity"] == 6.0


def test_scan_decrement(client: TestClient):
    client.post(
        "/api/items",
        json={"name": "Soda", "quantity": 5.0, "nfc_tag_id": "tag_002"},
    )

    response = client.post(
        "/api/scan",
        json={"nfc_tag_id": "tag_002", "action": "decrement"},
    )
    assert response.status_code == 200
    assert response.json()["new_quantity"] == 4.0


def test_scan_decrement_zero_boundary(client: TestClient):
    client.post(
        "/api/items",
        json={"name": "Empty", "quantity": 0.0, "nfc_tag_id": "tag_003"},
    )

    response = client.post(
        "/api/scan",
        json={"nfc_tag_id": "tag_003", "action": "decrement"},
    )
    # Depending on implementation logic, it should either stay 0 or error.
    # In my implementation: `if item.quantity > 0: ... else: raise HTTPException(400)`
    assert response.status_code == 400
    assert "Cannot decrement below 0" in response.json()["detail"]


def test_scan_unknown_tag(client: TestClient):
    response = client.post(
        "/api/scan",
        json={"nfc_tag_id": "unknown_tag", "action": "increment"},
    )
    assert response.status_code == 404
    assert "Item not associated" in response.json()["detail"]


def test_create_item_invalid_data(client: TestClient):
    # Missing name
    response = client.post(
        "/api/items",
        json={"quantity": 1.0},
    )
    assert response.status_code == 422

    # Negative quantity
    response = client.post(
        "/api/items",
        json={"name": "Bad", "quantity": -5.0},
    )
    assert response.status_code == 422
