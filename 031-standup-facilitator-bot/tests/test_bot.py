from unittest.mock import AsyncMock, MagicMock, patch

import discord
import pytest

from src.bot import StandupBot
from src.cogs.standup import StandupCog


@pytest.fixture
def bot() -> StandupBot:
    b = StandupBot()
    # Mock scheduler start to avoid errors
    b.scheduler.start = MagicMock()
    return b


@pytest.mark.asyncio
async def test_on_message_dm(bot: StandupBot) -> None:
    # Mock message
    message = AsyncMock(spec=discord.Message)
    message.author.bot = False
    message.author.id = 123
    message.content = "Answer"
    message.channel = AsyncMock(spec=discord.DMChannel)

    # Mock session manager
    bot.session_manager.handle_message = AsyncMock(  # type: ignore
        return_value=("Next question", False)
    )
    bot.get_context = AsyncMock(return_value=MagicMock(valid=False))  # type: ignore

    await bot.on_message(message)

    bot.session_manager.handle_message.assert_called_once_with(123, "Answer")
    message.channel.send.assert_called_once_with("Next question")


@pytest.mark.asyncio
async def test_on_message_bot_ignore(bot: StandupBot) -> None:
    message = AsyncMock(spec=discord.Message)
    message.author.bot = True

    bot.session_manager.handle_message = AsyncMock()  # type: ignore

    await bot.on_message(message)

    bot.session_manager.handle_message.assert_not_called()


@pytest.mark.asyncio
async def test_trigger_standups(bot: StandupBot) -> None:
    # Mock get_active_users
    with patch("src.bot.get_active_users", new_callable=AsyncMock) as mock_get_users:
        mock_get_users.return_value = [{"discord_id": 111}, {"discord_id": 222}]

        # Mock fetch_user
        user_mock = AsyncMock()
        bot.fetch_user = AsyncMock(return_value=user_mock)  # type: ignore

        # Mock session start
        bot.session_manager.start_session = MagicMock(return_value="Prompt")  # type: ignore

        await bot.trigger_standups()

        assert bot.fetch_user.call_count == 2
        assert user_mock.send.call_count == 2
        user_mock.send.assert_called_with("Prompt")


@pytest.mark.asyncio
async def test_post_daily_report(bot: StandupBot) -> None:
    # Mock config
    with patch("src.bot.get_config_value", new_callable=AsyncMock) as mock_config:
        mock_config.return_value = "999"

        # Mock channel
        channel_mock = AsyncMock(spec=discord.TextChannel)
        bot.get_channel = MagicMock(return_value=channel_mock)  # type: ignore

        # Mock standups
        with patch(
            "src.bot.get_todays_standups", new_callable=AsyncMock
        ) as mock_standups:
            mock_standups.return_value = [
                {"username": "UserA", "q1": "A", "q2": "B", "q3": "C"}
            ]

            await bot.post_daily_report()

            bot.get_channel.assert_called_with(999)
            channel_mock.send.assert_called_once()
            args, kwargs = channel_mock.send.call_args
            assert "embed" in kwargs
            embed = kwargs["embed"]
            assert len(embed.fields) == 1
            assert "UserA" in embed.fields[0].name


@pytest.mark.asyncio
async def test_cog_commands(bot: StandupBot) -> None:
    cog = StandupCog(bot)
    ctx = AsyncMock()
    ctx.author.id = 123
    ctx.author.name = "TestUser"

    # Test join
    with patch("src.cogs.standup.add_user", new_callable=AsyncMock) as mock_add:
        # Call the callback directly to bypass Command machinery
        await cog.join.callback(cog, ctx)  # type: ignore
        mock_add.assert_called_once_with(123, "TestUser")
        ctx.send.assert_called()

    # Test trigger
    bot.trigger_standups = AsyncMock()  # type: ignore
    await cog.trigger.callback(cog, ctx)  # type: ignore
    bot.trigger_standups.assert_called_once()
