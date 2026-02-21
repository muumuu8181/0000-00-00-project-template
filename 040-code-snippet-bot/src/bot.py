import io
import os

import discord
from discord import app_commands
from discord.ext import commands
from dotenv import load_dotenv

from src.database import Database
from src.manager import SnippetManager
from src.utils import detect_language, normalize_language

load_dotenv()

PREVIEW_LENGTH = 100
DISCORD_MAX_LENGTH = 4000
MIN_RATING = 1
MAX_RATING = 5


class SnippetBot(commands.Bot):
    def __init__(self) -> None:
        intents = discord.Intents.default()
        super().__init__(command_prefix="!", intents=intents)
        self.db = Database()
        self.manager = SnippetManager(self.db)

    async def setup_hook(self) -> None:
        await self.db.initialize()
        await self.add_cog(SnippetCog(self))
        # Syncing commands globally can be slow, but for this bot it's fine.
        # In production, specific guild sync is preferred for dev.
        # await self.tree.sync()


class SnippetCog(commands.Cog):
    def __init__(self, bot: SnippetBot) -> None:
        self.bot = bot
        self.manager = bot.manager

    snippet_group = app_commands.Group(
        name="snippet", description="Manage code snippets"
    )

    @snippet_group.command(name="add", description="Add a new code snippet")
    async def add(
        self,
        interaction: discord.Interaction,
        code: str,
        language: str | None = None,
        title: str = "Untitled",
    ) -> None:
        # If language is not provided, detect it
        if not language:
            language = detect_language(code)
        else:
            normalized = normalize_language(language)
            if normalized:
                language = normalized

        snippet_id = await self.manager.add_snippet(
            code, language, title, interaction.user.id
        )

        embed = discord.Embed(
            title=f"Snippet Added: {title}", color=discord.Color.green()
        )
        embed.add_field(name="ID", value=str(snippet_id))
        embed.add_field(name="Language", value=language)
        # Preview
        if len(code) > PREVIEW_LENGTH:
            preview = code[:PREVIEW_LENGTH] + "..."
        else:
            preview = code

        embed.add_field(
            name="Code", value=f"```{language}\n{preview}\n```", inline=False
        )

        await interaction.response.send_message(embed=embed)

    @snippet_group.command(name="get", description="Get a snippet by ID")
    async def get(self, interaction: discord.Interaction, snippet_id: int) -> None:
        snippet = await self.manager.get_snippet(snippet_id)
        if not snippet:
            await interaction.response.send_message(
                "Snippet not found.", ephemeral=True
            )
            return

        embed = discord.Embed(title=snippet.title, color=discord.Color.blue())

        tags = await self.manager.get_tags(snippet_id)
        if tags:
            embed.add_field(name="Tags", value=", ".join(tags), inline=False)

        footer_text = (
            f"ID: {snippet.id} | Author: {snippet.author_id} | "
            f"Rating: {snippet.rating_sum}/{snippet.rating_count}"
        )
        embed.set_footer(text=footer_text)

        if len(snippet.code) > DISCORD_MAX_LENGTH:
            # Send as file
            file_obj = io.BytesIO(snippet.code.encode("utf-8"))
            file = discord.File(
                fp=file_obj, filename=f"snippet_{snippet.id}.{snippet.language}"
            )
            await interaction.response.send_message(
                content=f"Snippet {snippet.id} is too long for preview.", file=file
            )
        else:
            embed.description = f"```{snippet.language}\n{snippet.code}\n```"
            await interaction.response.send_message(embed=embed)

    @snippet_group.command(name="search", description="Search snippets")
    async def search(self, interaction: discord.Interaction, query: str) -> None:
        results = await self.manager.search_snippets(query)
        if not results:
            await interaction.response.send_message(
                "No snippets found.", ephemeral=True
            )
            return

        embed = discord.Embed(
            title=f"Search Results for '{query}'", color=discord.Color.orange()
        )
        for s in results[:10]:  # Limit to 10
            embed.add_field(
                name=f"[{s.id}] {s.title}",
                value=f"Language: {s.language}",
                inline=False,
            )

        await interaction.response.send_message(embed=embed)

    @snippet_group.command(name="tag", description="Add a tag to a snippet")
    async def tag(
        self, interaction: discord.Interaction, snippet_id: int, tag: str
    ) -> None:
        if not await self.manager.get_snippet(snippet_id):
            await interaction.response.send_message(
                "Snippet not found.", ephemeral=True
            )
            return

        await self.manager.add_tag(snippet_id, tag)
        await interaction.response.send_message(
            f"Added tag '{tag}' to snippet {snippet_id}."
        )

    @snippet_group.command(name="fork", description="Fork a snippet")
    async def fork(self, interaction: discord.Interaction, snippet_id: int) -> None:
        new_id = await self.manager.fork_snippet(snippet_id, interaction.user.id)
        if not new_id:
            await interaction.response.send_message(
                "Snippet not found.", ephemeral=True
            )
            return

        await interaction.response.send_message(
            f"Forked snippet {snippet_id} to new ID {new_id}."
        )

    @snippet_group.command(name="rate", description="Rate a snippet (1-5)")
    async def rate(
        self, interaction: discord.Interaction, snippet_id: int, score: int
    ) -> None:
        if not (MIN_RATING <= score <= MAX_RATING):
            await interaction.response.send_message(
                "Score must be between 1 and 5.", ephemeral=True
            )
            return

        success = await self.manager.rate_snippet(snippet_id, score)
        if not success:
            await interaction.response.send_message(
                "Snippet not found.", ephemeral=True
            )
            return

        await interaction.response.send_message(
            f"Rated snippet {snippet_id} with {score} stars."
        )


def run_bot() -> None:
    token = os.getenv("DISCORD_TOKEN")
    if not token:
        print("Error: DISCORD_TOKEN not found in environment variables.")
        return

    bot = SnippetBot()
    bot.run(token)


if __name__ == "__main__":
    run_bot()
