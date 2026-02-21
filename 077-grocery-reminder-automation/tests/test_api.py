from fastapi.testclient import TestClient


def test_create_and_read_item(client: TestClient):
    """Normal Case: Create an item and verify it exists."""
    response = client.post(
        "/api/items",
        json={"name": "Milk", "quantity": 2, "threshold": 1, "nfc_tag_id": "tag123"},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "Milk"
    assert data["quantity"] == 2
    assert "id" in data

    item_id = data["id"]
    response = client.get("/api/items")
    assert response.status_code == 200
    items = response.json()
    assert len(items) == 1
    assert items[0]["id"] == item_id


def test_create_item_invalid_input(client: TestClient):
    """Error Case: Try to create an item with missing required fields."""
    response = client.post(
        "/api/items",
        json={"quantity": 5},  # Missing name
    )
    assert response.status_code == 422  # Validation Error


def test_update_item_boundary(client: TestClient):
    """Boundary Case: Decrement quantity to 0 and verify behavior."""
    # Create item
    response = client.post(
        "/api/items",
        json={"name": "Bread", "quantity": 1, "threshold": 1, "nfc_tag_id": "tag456"},
    )
    item_id = response.json()["id"]

    # Update to 0
    response = client.put(
        f"/api/items/{item_id}",
        json={"quantity": 0},
    )
    assert response.status_code == 200
    assert response.json()["quantity"] == 0

    # Scan decrement below 0 (should stay 0)
    # Using the scan endpoint logic:
    # First, let's verify scan endpoint works for registered tag
    response = client.post(
        "/api/scan",
        json={"nfc_tag_id": "tag456", "action": "decrement"},
    )
    assert response.status_code == 200
    assert response.json()["quantity"] == 0  # Should not go negative


def test_scan_unknown_tag(client: TestClient):
    """Error Case: Scan a tag that doesn't exist."""
    response = client.post(
        "/api/scan",
        json={"nfc_tag_id": "unknown_tag", "action": "increment"},
    )
    assert response.status_code == 404
    assert "not registered" in response.json()["detail"]


def test_delete_item(client: TestClient):
    """Normal Case: Delete an item."""
    # Create item
    response = client.post(
        "/api/items",
        json={"name": "Eggs", "quantity": 12},
    )
    item_id = response.json()["id"]

    # Delete
    response = client.delete(f"/api/items/{item_id}")
    assert response.status_code == 200

    # Verify gone
    response = client.get("/api/items")
    items = response.json()
    assert len(items) == 0


def test_shopping_list(client: TestClient):
    """Verify shopping list logic."""
    # Add item with quantity > threshold
    client.post(
        "/api/items",
        json={"name": "Milk", "quantity": 2, "threshold": 1},
    )
    # Add item with quantity <= threshold
    client.post(
        "/api/items",
        json={"name": "Bread", "quantity": 1, "threshold": 2},
    )

    response = client.get("/api/shopping-list")
    assert response.status_code == 200
    items = response.json()
    assert len(items) == 1
    assert items[0]["name"] == "Bread"
