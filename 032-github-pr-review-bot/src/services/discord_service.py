import discord
from discord import Embed, Color
from discord.abc import Messageable
from typing import Optional, cast
import logging

from src.config import config
from src.schemas import PullRequestEvent, PullRequestReviewEvent

logger = logging.getLogger(__name__)


class DiscordService:
    def __init__(self, client: discord.Client):
        self.client = client
        self.channel_id = int(config.DISCORD_CHANNEL_ID)

    async def send_message(self, content: str = "", embed: Optional[Embed] = None):
        """Sends a message to the configured channel."""
        if not self.client.is_ready():
            logger.warning("Discord client is not ready. Message not sent.")
            return

        channel = self.client.get_channel(self.channel_id)
        if not channel:
            try:
                channel = await self.client.fetch_channel(self.channel_id)
            except Exception as e:
                logger.error(f"Failed to fetch channel {self.channel_id}: {e}")
                return

        if channel:
            # Check if channel has send method (duck typing for compatibility with Mocks and various channel types)
            if not hasattr(channel, "send"):
                logger.error(
                    f"Channel {self.channel_id} type {type(channel)} does not support sending messages."
                )
                return

            try:
                # Cast to Messageable for mypy, though we checked for 'send' at runtime
                messageable_channel = cast(Messageable, channel)
                # discord.py's send method accepts embed=None, but mypy might complain if strict
                await messageable_channel.send(content=content, embed=embed)  # type: ignore
            except Exception as e:
                logger.error(f"Failed to send message: {e}")
        else:
            logger.error(f"Channel {self.channel_id} not found.")

    def create_pr_embed(self, event: PullRequestEvent) -> Embed:
        pr = event.pull_request
        repo = event.repository
        sender = event.sender
        action = event.action

        color = Color.blue()
        title = f"PR #{pr.number}: {pr.title}"
        description = f"**Action:** {action.replace('_', ' ').capitalize()}\n**Repo:** [{repo.full_name}]({repo.html_url})\n**Author:** [{pr.user.login}]({pr.user.html_url})"

        if action == "opened":
            color = Color.green()
        elif action == "closed":
            if pr.merged:
                color = Color.purple()
                description += "\n**Status:** Merged 💜"
            else:
                color = Color.red()
                description += "\n**Status:** Closed ❌"
        elif action == "review_requested":
            color = Color.orange()
            # List reviewers if available in the payload or PR object
            pass

        embed = Embed(
            title=title, url=pr.html_url, description=description, color=color
        )
        embed.set_author(
            name=sender.login, icon_url=sender.avatar_url, url=sender.html_url
        )
        embed.set_footer(text=f"GitHub PR Notification • {repo.name}")

        return embed

    def create_review_embed(self, event: PullRequestReviewEvent) -> Embed:
        pr = event.pull_request
        review = event.review
        repo = event.repository

        state_map = {
            "approved": ("Approved ✅", Color.green()),
            "changes_requested": ("Changes Requested ⚠️", Color.red()),
            "commented": ("Commented 💬", Color.light_grey()),
            "dismissed": ("Review Dismissed 🚫", Color.dark_grey()),
        }

        state_str, color = state_map.get(
            review.state, (review.state.capitalize(), Color.blue())
        )

        title = f"Review on PR #{pr.number}: {pr.title}"
        description = (
            f"**Reviewer:** [{review.user.login}]({review.user.html_url})\n"
            f"**Verdict:** {state_str}\n"
            f"**Repo:** [{repo.full_name}]({repo.html_url})"
        )

        if review.body:
            # Truncate body if too long
            body = review.body[:200] + "..." if len(review.body) > 200 else review.body
            description += f"\n\n> {body}"

        embed = Embed(
            title=title, url=review.html_url, description=description, color=color
        )
        embed.set_thumbnail(url=review.user.avatar_url)

        return embed
