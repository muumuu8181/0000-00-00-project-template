import datetime
from unittest.mock import AsyncMock

import pytest

from src.bot import SnippetBot, SnippetCog
from src.database import Snippet


@pytest.fixture
def mock_bot() -> AsyncMock:
    bot = AsyncMock(spec=SnippetBot)
    bot.manager = AsyncMock()
    return bot


@pytest.fixture
def cog(mock_bot: AsyncMock) -> SnippetCog:
    return SnippetCog(mock_bot)


@pytest.mark.asyncio
async def test_add_command(cog: SnippetCog, mock_bot: AsyncMock) -> None:
    interaction = AsyncMock()
    interaction.user.id = 123
    mock_bot.manager.add_snippet.return_value = 1

    # app_commands.command decorator wraps the function.
    # To test logic, we invoke the callback directly if possible or call the method
    # if it's bound. In discord.py 2.0+, app_commands methods are Command objects.
    # We can access the original callback via .callback

    await cog.add.callback(cog, interaction, "print('hello')", "python", "My Snippet")  # type: ignore[arg-type, call-arg]

    mock_bot.manager.add_snippet.assert_called_once_with(
        "print('hello')", "python", "My Snippet", 123
    )
    interaction.response.send_message.assert_called_once()
    _, kwargs = interaction.response.send_message.call_args
    # Check embed title
    assert kwargs["embed"].title == "Snippet Added: My Snippet"


@pytest.mark.asyncio
async def test_get_command(cog: SnippetCog, mock_bot: AsyncMock) -> None:
    interaction = AsyncMock()
    snippet = Snippet(
        id=1,
        code="print(1)",
        language="python",
        title="Test",
        author_id=123,
        created_at=datetime.datetime.now(),
        rating_sum=0,
        rating_count=0,
        parent_id=None,
    )

    mock_bot.manager.get_snippet.return_value = snippet
    mock_bot.manager.get_tags.return_value = ["test-tag"]

    await cog.get.callback(cog, interaction, 1)  # type: ignore[arg-type, call-arg]

    interaction.response.send_message.assert_called_once()
    _, kwargs = interaction.response.send_message.call_args
    assert "print(1)" in kwargs["embed"].description

    # Verify tags field
    fields = kwargs["embed"].fields
    assert any(f.name == "Tags" and "test-tag" in f.value for f in fields)


@pytest.mark.asyncio
async def test_tag_command(cog: SnippetCog, mock_bot: AsyncMock) -> None:
    interaction = AsyncMock()
    snippet = Snippet(
        id=1,
        code="print(1)",
        language="python",
        title="Test",
        author_id=123,
        created_at=datetime.datetime.now(),
        rating_sum=0,
        rating_count=0,
        parent_id=None,
    )
    mock_bot.manager.get_snippet.return_value = snippet

    await cog.tag.callback(cog, interaction, 1, "urgent")  # type: ignore[arg-type, call-arg]

    mock_bot.manager.add_tag.assert_called_once_with(1, "urgent")
    interaction.response.send_message.assert_called_once()
