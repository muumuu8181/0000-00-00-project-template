from unittest.mock import MagicMock, AsyncMock, patch
import pytest

# Patch discord.Client before importing main to prevent actual connection attempt during tests
with patch("discord.Client") as mock_client_cls:
    mock_client_instance = MagicMock()
    mock_client_instance.start = AsyncMock()
    mock_client_instance.close = AsyncMock()
    mock_client_instance.is_closed.return_value = False
    mock_client_cls.return_value = mock_client_instance

    from fastapi.testclient import TestClient
    from src.main import app

client = TestClient(app)


@pytest.fixture
def mock_verify_signature():
    with patch(
        "src.services.github_service.GithubService.verify_signature", return_value=True
    ) as mock:
        yield mock


@pytest.fixture
def mock_handle_pr():
    with patch(
        "src.services.github_service.GithubService.handle_pull_request_event",
        new_callable=AsyncMock,
    ) as mock:
        yield mock


def test_health_check():
    response = client.get("/")
    assert response.status_code == 200
    # status relies on discord_client.is_ready() which is mocked
    # mock_client_instance.is_ready() returns generic mock (truthy? usually MagicMock is truthy)
    # Let's check what it returns.


def test_webhook_missing_signature():
    # Patch config to ensure secret is set
    with patch("src.config.config.GITHUB_WEBHOOK_SECRET", "secret"):
        response = client.post(
            "/webhook", json={"foo": "bar"}, headers={"X-GitHub-Event": "ping"}
        )
        assert response.status_code == 401
        assert response.json()["detail"] == "Missing signature"


def test_webhook_invalid_signature():
    with patch("src.config.config.GITHUB_WEBHOOK_SECRET", "secret"):
        with patch(
            "src.services.github_service.GithubService.verify_signature",
            return_value=False,
        ):
            response = client.post(
                "/webhook",
                json={"foo": "bar"},
                headers={
                    "X-GitHub-Event": "ping",
                    "X-Hub-Signature-256": "sha256=invalid",
                },
            )
            assert response.status_code == 401
            assert response.json()["detail"] == "Invalid signature"


def test_webhook_valid_ping(mock_verify_signature):
    with patch("src.config.config.GITHUB_WEBHOOK_SECRET", "secret"):
        response = client.post(
            "/webhook",
            json={"zen": "Design for failure"},
            headers={"X-GitHub-Event": "ping", "X-Hub-Signature-256": "sha256=valid"},
        )
        assert response.status_code == 200
        assert response.json() == {"msg": "pong"}


def test_webhook_pr_opened(mock_verify_signature, mock_handle_pr, sample_pr_payload):
    with patch("src.config.config.GITHUB_WEBHOOK_SECRET", "secret"):
        response = client.post(
            "/webhook",
            json=sample_pr_payload,
            headers={
                "X-GitHub-Event": "pull_request",
                "X-Hub-Signature-256": "sha256=valid",
            },
        )
        assert response.status_code == 200
        mock_handle_pr.assert_awaited_once()


def test_webhook_invalid_payload(mock_verify_signature):
    with patch("src.config.config.GITHUB_WEBHOOK_SECRET", "secret"):
        response = client.post(
            "/webhook",
            content=b"invalid json",
            headers={
                "X-GitHub-Event": "pull_request",
                "X-Hub-Signature-256": "sha256=valid",
            },
        )
        assert response.status_code == 400
