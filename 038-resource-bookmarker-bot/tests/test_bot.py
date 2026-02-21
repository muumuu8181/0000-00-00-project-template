import pytest
from unittest.mock import MagicMock, AsyncMock, patch
import discord
from src.bot import on_raw_reaction_add, search, list_bookmarks, delete, bot


@pytest.mark.asyncio
async def test_on_raw_reaction_add_bookmark():
    # Mock payload
    payload = MagicMock()
    payload.emoji = MagicMock()
    payload.emoji.__str__.return_value = "🔖"  # Default emoji
    payload.user_id = 123
    payload.channel_id = 456
    payload.message_id = 789

    # Mock channel and message
    # Use MagicMock with spec to satisfy isinstance check
    mock_channel = MagicMock(spec=discord.TextChannel)
    mock_message = AsyncMock()
    mock_message.content = "Check this https://example.com #cool"

    # fetch_message is an async method on TextChannel
    mock_channel.fetch_message = AsyncMock(return_value=mock_message)

    # Patch bot methods
    with patch.object(bot, "get_channel", return_value=mock_channel), patch.object(
        bot, "db", MagicMock()
    ) as mock_db, patch(
        "src.bot.extract_urls", return_value=["https://example.com"]
    ), patch(
        "src.bot.fetch_page_title", new_callable=AsyncMock
    ) as mock_fetch_title:

        mock_fetch_title.return_value = "Example Title"
        mock_db.add_bookmark.return_value = 1

        await on_raw_reaction_add(payload)

        mock_db.add_bookmark.assert_called_once()
        args, kwargs = mock_db.add_bookmark.call_args
        assert kwargs["url"] == "https://example.com"
        assert kwargs["title"] == "Example Title"
        assert kwargs["tags"] == ["cool"]

        mock_message.add_reaction.assert_called_with("✅")


@pytest.mark.asyncio
async def test_on_raw_reaction_add_ignore():
    payload = MagicMock()
    payload.emoji.__str__.return_value = "👎"  # Not bookmark emoji

    with patch.object(bot, "db", MagicMock()) as mock_db:
        await on_raw_reaction_add(payload)
        mock_db.add_bookmark.assert_not_called()


@pytest.mark.asyncio
async def test_search_command():
    interaction = AsyncMock()

    with patch.object(bot, "db", MagicMock()) as mock_db:
        mock_db.search_bookmarks.return_value = [
            {"id": 1, "title": "Test", "url": "http://test.com", "tags": "tag1,tag2"}
        ]

        await search.callback(interaction, "Test")

        interaction.response.send_message.assert_called_once()
        args, _ = interaction.response.send_message.call_args
        assert "Test" in args[0]
        assert "http://test.com" in args[0]
        assert "#tag1 #tag2" in args[0]


@pytest.mark.asyncio
async def test_list_command():
    interaction = AsyncMock()

    with patch.object(bot, "db", MagicMock()) as mock_db:
        mock_db.get_recent_bookmarks.return_value = [
            {"id": 1, "title": "Test", "url": "http://test.com", "tags": "tag1"}
        ]

        await list_bookmarks.callback(interaction)

        interaction.response.send_message.assert_called_once()
        args, _ = interaction.response.send_message.call_args
        assert "Recent Bookmarks" in args[0]


@pytest.mark.asyncio
async def test_delete_command():
    interaction = AsyncMock()
    interaction.user.id = 123

    with patch.object(bot, "db", MagicMock()) as mock_db:
        mock_db.delete_bookmark.return_value = True

        await delete.callback(interaction, 1)

        mock_db.delete_bookmark.assert_called_with(1, 123)
        interaction.response.send_message.assert_called_once()
        args, _ = interaction.response.send_message.call_args
        assert "deleted" in args[0]
