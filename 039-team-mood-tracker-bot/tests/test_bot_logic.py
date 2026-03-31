from typing import Any, Optional
from unittest.mock import AsyncMock, MagicMock, patch

import discord
import pytest

from src.bot import config, mood


# Mock discord.Interaction
def get_mock_interaction(guild_id: Optional[int] = 123, user_id: int = 456) -> Any:
    # We return Any because strict typing Mock objects is painful in Mypy
    interaction = AsyncMock(spec=discord.Interaction)
    interaction.guild_id = guild_id
    interaction.user = MagicMock(spec=discord.User)
    interaction.user.id = user_id
    interaction.response = AsyncMock()
    return interaction


@pytest.mark.asyncio
async def test_mood_command_valid() -> None:
    # Setup
    interaction = get_mock_interaction()

    # Mock bot instance attached to command
    # (implicit in discord.py structure but tricky here)
    # The 'mood' function is a standalone async function decorated.
    # It uses 'bot' from global scope in src/bot.py.
    # We need to patch 'src.bot.bot'

    with patch("src.bot.bot") as mock_bot:
        mock_bot.get_user_hash.return_value = "hashed_user"
        mock_bot.db.add_mood = AsyncMock()

        # Execute
        await mood.callback(interaction, score=4, comment="Good")  # type: ignore

        # Verify
        mock_bot.get_user_hash.assert_called_with(456)
        mock_bot.db.add_mood.assert_called_with(123, "hashed_user", 4, "Good")
        interaction.response.send_message.assert_called_once()
        args, _ = interaction.response.send_message.call_args
        assert "Mood logged" in args[0]


@pytest.mark.asyncio
async def test_mood_command_invalid_score() -> None:
    interaction = get_mock_interaction()

    with patch("src.bot.bot") as mock_bot:
        # Execute
        await mood.callback(interaction, score=6, comment="Too high")  # type: ignore

        # Verify
        mock_bot.db.add_mood.assert_not_called()
        interaction.response.send_message.assert_called_with(
            "Score must be between 1 and 5.", ephemeral=True
        )


@pytest.mark.asyncio
async def test_mood_command_no_guild() -> None:
    interaction = get_mock_interaction(guild_id=None)

    with patch("src.bot.bot") as mock_bot:
        mock_bot.get_user_hash.return_value = "hashed_user"

        # Execute
        await mood.callback(interaction, score=4)  # type: ignore

        # Verify
        mock_bot.db.add_mood.assert_not_called()
        interaction.response.send_message.assert_called_with(
            "This command can only be used in a server.", ephemeral=True
        )


@pytest.mark.asyncio
async def test_config_command() -> None:
    interaction = get_mock_interaction()

    channel = MagicMock(spec=discord.TextChannel)
    channel.id = 999
    channel.mention = "<#999>"

    role = MagicMock(spec=discord.Role)
    role.id = 888
    role.mention = "<@&888>"

    with patch("src.bot.bot") as mock_bot:
        mock_bot.db.get_config = AsyncMock(
            return_value={"report_channel_id": None, "admin_role_id": None}
        )
        mock_bot.db.update_config = AsyncMock()

        # Execute
        await config.callback(interaction, channel=channel, role=role)  # type: ignore

        # Verify
        mock_bot.db.update_config.assert_called_with(123, 999, 888)
        interaction.response.send_message.assert_called_once()
