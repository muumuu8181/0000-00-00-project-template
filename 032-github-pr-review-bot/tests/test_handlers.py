import pytest
from unittest.mock import AsyncMock, MagicMock
from src.schemas import PullRequestEvent, PullRequestReviewEvent


@pytest.mark.asyncio
async def test_discord_service_send_message_calls_client(discord_service):
    # Setup
    channel_mock = AsyncMock()
    discord_service.client.get_channel.return_value = channel_mock

    # Act
    await discord_service.send_message("test message")

    # Assert
    discord_service.client.get_channel.assert_called_once_with(
        discord_service.channel_id
    )
    channel_mock.send.assert_awaited_once()
    args, kwargs = channel_mock.send.call_args
    assert kwargs["content"] == "test message"


@pytest.mark.asyncio
async def test_github_service_handle_pr_opened(
    github_service, discord_service, sample_pr_payload
):
    # Setup
    discord_service.send_message = AsyncMock()
    discord_service.create_pr_embed = MagicMock(return_value="embed")

    event = PullRequestEvent(**sample_pr_payload)

    # Act
    await github_service.handle_pull_request_event(event)

    # Assert
    discord_service.create_pr_embed.assert_called_once()
    discord_service.send_message.assert_awaited_once_with(content="", embed="embed")


@pytest.mark.asyncio
async def test_github_service_handle_pr_review_requested(
    github_service, discord_service, sample_pr_payload
):
    # Setup
    sample_pr_payload["action"] = "review_requested"
    # Add requested reviewers
    sample_pr_payload["pull_request"]["requested_reviewers"] = [
        {"login": "rev1", "avatar_url": "", "html_url": ""},
        {"login": "rev2", "avatar_url": "", "html_url": ""},
    ]

    discord_service.send_message = AsyncMock()
    discord_service.create_pr_embed = MagicMock(return_value="embed")

    event = PullRequestEvent(**sample_pr_payload)

    # Act
    await github_service.handle_pull_request_event(event)

    # Assert
    discord_service.create_pr_embed.assert_called_once()
    discord_service.send_message.assert_awaited_once()
    kwargs = discord_service.send_message.call_args.kwargs
    assert "@rev1" in kwargs["content"]
    assert "@rev2" in kwargs["content"]


@pytest.mark.asyncio
async def test_github_service_handle_review_submitted(
    github_service, discord_service, sample_review_payload
):
    # Setup
    discord_service.send_message = AsyncMock()
    discord_service.create_review_embed = MagicMock(return_value="embed")

    event = PullRequestReviewEvent(**sample_review_payload)

    # Act
    await github_service.handle_pull_request_review_event(event)

    # Assert
    discord_service.create_review_embed.assert_called_once()
    discord_service.send_message.assert_awaited_once_with(embed="embed")
