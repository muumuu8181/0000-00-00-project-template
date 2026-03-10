import pytest
from unittest.mock import AsyncMock, MagicMock

from src.services.discord_service import DiscordService
from src.services.github_service import GithubService


@pytest.fixture
def mock_discord_client():
    client = MagicMock()
    client.is_ready.return_value = True
    client.get_channel.return_value = AsyncMock()
    client.fetch_channel.return_value = AsyncMock()
    # Mock send method on the channel mock
    channel_mock = AsyncMock()
    client.get_channel.return_value = channel_mock
    client.fetch_channel.return_value = channel_mock
    return client


@pytest.fixture
def discord_service(mock_discord_client):
    service = DiscordService(mock_discord_client)
    return service


@pytest.fixture
def github_service(discord_service):
    service = GithubService(discord_service)
    # Mock config used inside verify_signature if needed, but easier to mock the method itself in API tests
    # or ensure config is mocked
    return service


@pytest.fixture
def sample_pr_payload():
    return {
        "action": "opened",
        "number": 1,
        "pull_request": {
            "id": 100,
            "number": 1,
            "title": "Test PR",
            "html_url": "http://github.com/user/repo/pull/1",
            "user": {
                "login": "octocat",
                "avatar_url": "http://avatar.url",
                "html_url": "http://user.url",
            },
            "body": "This is a test PR",
            "state": "open",
            "draft": False,
            "merged": False,
            "requested_reviewers": [],
            "assignees": [],
        },
        "repository": {
            "name": "repo",
            "full_name": "user/repo",
            "html_url": "http://github.com/user/repo",
        },
        "sender": {
            "login": "octocat",
            "avatar_url": "http://avatar.url",
            "html_url": "http://user.url",
        },
    }


@pytest.fixture
def sample_review_payload():
    return {
        "action": "submitted",
        "pull_request": {
            "id": 100,
            "number": 1,
            "title": "Test PR",
            "html_url": "http://github.com/user/repo/pull/1",
            "user": {
                "login": "octocat",
                "avatar_url": "http://avatar.url",
                "html_url": "http://user.url",
            },
            "state": "open",
            "requested_reviewers": [],
            "assignees": [],
        },
        "review": {
            "id": 200,
            "user": {
                "login": "reviewer",
                "avatar_url": "http://avatar.url",
                "html_url": "http://user.url",
            },
            "body": "LGTM",
            "state": "approved",
            "html_url": "http://review.url",
        },
        "repository": {
            "name": "repo",
            "full_name": "user/repo",
            "html_url": "http://github.com/user/repo",
        },
        "sender": {
            "login": "reviewer",
            "avatar_url": "http://avatar.url",
            "html_url": "http://user.url",
        },
    }
