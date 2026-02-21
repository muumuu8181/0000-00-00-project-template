import os
import discord
from discord import app_commands
from discord.ext import commands
import logging
from dotenv import load_dotenv
from .db import Database
from .utils import extract_urls, fetch_page_title

# Setup logging
logging.basicConfig(
    level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)

# Load env
load_dotenv()
TOKEN = os.getenv("DISCORD_TOKEN")
DB_PATH = os.getenv("DB_PATH", "bookmarks.db")
BOOKMARK_EMOJI = os.getenv("BOOKMARK_EMOJI", "🔖")

# Intents
intents = discord.Intents.default()
intents.message_content = True  # Needed to read message content for URL extraction


class BookmarkBot(commands.Bot):
    def __init__(self):
        super().__init__(command_prefix="!", intents=intents)
        self.db = Database(DB_PATH)

    async def setup_hook(self):
        await self.tree.sync()

    async def on_ready(self):
        logger.info(f"Logged in as {self.user} (ID: {self.user.id})")


bot = BookmarkBot()


@bot.event
async def on_raw_reaction_add(payload: discord.RawReactionActionEvent):
    # Check if the reaction is the bookmark emoji
    if str(payload.emoji) != BOOKMARK_EMOJI:
        return

    # Don't bookmark bot's own messages if desired, but user might want to.
    # We need to fetch the message to get content
    channel = bot.get_channel(payload.channel_id)
    if not channel:
        try:
            channel = await bot.fetch_channel(payload.channel_id)
        except discord.NotFound:
            return

    if not isinstance(channel, discord.abc.Messageable):
        return

    try:
        message = await channel.fetch_message(payload.message_id)
    except discord.NotFound:
        return

    # Check for URLs
    urls = extract_urls(message.content)
    if not urls:
        return

    # For simplicity, save the first URL found, or all?
    # Let's save the first one for now as per "Resource Bookmarker" usually implies one main link.
    url = urls[0]

    # Extract tags (words starting with #)
    tags = [word[1:] for word in message.content.split() if word.startswith("#")]

    # Fetch title
    title = await fetch_page_title(url) or "No Title"

    # Save to DB
    try:
        bookmark_id = bot.db.add_bookmark(
            user_id=payload.user_id,
            channel_id=payload.channel_id,
            message_id=payload.message_id,
            url=url,
            title=title,
            tags=tags,
        )
        logger.info(f"Saved bookmark {bookmark_id} for user {payload.user_id}")

        # React with checkmark to confirm
        await message.add_reaction("✅")
    except Exception as e:
        logger.error(f"Failed to save bookmark: {e}")


@bot.tree.command(name="search", description="Search saved bookmarks by keyword or tag")
@app_commands.describe(query="Keyword or tag to search for")
async def search(interaction: discord.Interaction, query: str):
    results = bot.db.search_bookmarks(query)
    if not results:
        await interaction.response.send_message("No bookmarks found.", ephemeral=True)
        return

    response = f"**Search Results for '{query}':**\n"
    for r in results[:5]:  # Limit to 5
        tags_str = f" (#{r['tags'].replace(',', ' #')})" if r["tags"] else ""
        response += f"• **{r['title']}**\n  {r['url']}{tags_str}\n  (ID: {r['id']})\n"

    if len(results) > 5:
        response += f"\n*...and {len(results) - 5} more.*"

    await interaction.response.send_message(response, ephemeral=True)


@bot.tree.command(name="list", description="List recent bookmarks")
async def list_bookmarks(interaction: discord.Interaction):
    results = bot.db.get_recent_bookmarks(10)
    if not results:
        await interaction.response.send_message("No bookmarks yet.", ephemeral=True)
        return

    response = "**Recent Bookmarks:**\n"
    for r in results:
        tags_str = f" (#{r['tags'].replace(',', ' #')})" if r["tags"] else ""
        response += f"• **{r['title']}**\n  {r['url']}{tags_str}\n"

    await interaction.response.send_message(response, ephemeral=True)


@bot.tree.command(name="delete", description="Delete a bookmark by ID")
@app_commands.describe(bookmark_id="ID of the bookmark to delete")
async def delete(interaction: discord.Interaction, bookmark_id: int):
    # Only allow deleting own bookmarks
    success = bot.db.delete_bookmark(bookmark_id, interaction.user.id)
    if success:
        await interaction.response.send_message(
            f"Bookmark {bookmark_id} deleted.", ephemeral=True
        )
    else:
        await interaction.response.send_message(
            f"Could not delete bookmark {bookmark_id}. It might not exist or you don't own it.",
            ephemeral=True,
        )


def main():
    if TOKEN:
        bot.run(TOKEN)
    else:
        logger.error("DISCORD_TOKEN not found in environment variables.")


if __name__ == "__main__":
    main()
