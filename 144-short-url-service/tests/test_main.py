from datetime import datetime, timedelta, timezone

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from src import models


def test_create_short_url(client: TestClient) -> None:
    response = client.post("/shorten", json={"target_url": "https://example.com"})
    assert response.status_code == 201
    data = response.json()
    # Pydantic normalizes URLs (adds trailing slash if path is empty)
    assert data["target_url"].rstrip("/") == "https://example.com"
    assert "slug" in data
    assert "short_url" in data
    assert data["clicks"] == 0


def test_create_custom_slug(client: TestClient) -> None:
    response = client.post(
        "/shorten",
        json={"target_url": "https://example.com", "custom_slug": "my-custom-slug"},
    )
    assert response.status_code == 201
    data = response.json()
    assert data["slug"] == "my-custom-slug"


def test_create_duplicate_slug(client: TestClient) -> None:
    client.post(
        "/shorten",
        json={"target_url": "https://example.com", "custom_slug": "dup-slug"},
    )
    response = client.post(
        "/shorten", json={"target_url": "https://google.com", "custom_slug": "dup-slug"}
    )
    assert response.status_code == 400
    assert "Slug already in use" in response.json()["detail"]


def test_redirect(client: TestClient) -> None:
    # Create
    create_resp = client.post(
        "/shorten",
        json={"target_url": "https://example.com", "custom_slug": "redirect-test"},
    )
    assert create_resp.status_code == 201

    # Redirect
    response = client.get("/redirect-test", follow_redirects=False)
    assert response.status_code == 307
    assert response.headers["location"].rstrip("/") == "https://example.com"


def test_redirect_not_found(client: TestClient) -> None:
    response = client.get("/non-existent-slug")
    assert response.status_code == 404


def test_redirect_expired(client: TestClient, db: Session) -> None:
    # Create expired link (-1 day expiry) manually
    expired_item = models.URLItem(
        slug="expired",
        target_url="https://expired.com",
        expires_at=datetime.now(timezone.utc) - timedelta(days=1),
    )
    db.add(expired_item)
    db.commit()

    response = client.get("/expired", follow_redirects=False)
    assert response.status_code == 410
    assert "URL has expired" in response.json()["detail"]


def test_qr_code(client: TestClient) -> None:
    client.post(
        "/shorten", json={"target_url": "https://example.com", "custom_slug": "qr-test"}
    )
    response = client.get("/qr-test/qr")
    assert response.status_code == 200
    assert response.headers["content-type"] == "image/png"


def test_stats(client: TestClient) -> None:
    client.post(
        "/shorten",
        json={"target_url": "https://example.com", "custom_slug": "stats-test"},
    )

    # Click 3 times
    client.get("/stats-test", follow_redirects=False)
    client.get("/stats-test", follow_redirects=False)
    client.get("/stats-test", follow_redirects=False)

    response = client.get("/stats/stats-test")
    assert response.status_code == 200
    data = response.json()
    assert data["total_clicks"] == 3
    assert len(data["daily_clicks"]) > 0


def test_password_protection(client: TestClient) -> None:
    client.post(
        "/shorten",
        json={
            "target_url": "https://secret.com",
            "custom_slug": "secret",
            "password": "my-secret-pass",
        },
    )

    # Without password
    response = client.get("/secret", follow_redirects=False)
    assert response.status_code == 401

    # With wrong password
    response = client.get("/secret?password=wrong", follow_redirects=False)
    assert response.status_code == 403

    # With correct password
    response = client.get("/secret?password=my-secret-pass", follow_redirects=False)
    assert response.status_code == 307
    assert response.headers["location"].rstrip("/") == "https://secret.com"
