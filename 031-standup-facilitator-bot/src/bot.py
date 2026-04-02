import logging
from datetime import datetime

import discord
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.cron import CronTrigger
from discord.ext import commands

from src.cogs.standup import StandupCog
from src.config import Config
from src.db import get_active_users, get_config_value, get_todays_standups, init_db
from src.session import SessionManager

logger = logging.getLogger(__name__)


class StandupBot(commands.Bot):
    def __init__(self) -> None:
        intents = discord.Intents.default()
        intents.members = True
        intents.message_content = True
        intents.dm_messages = True

        # Command prefix is "!standup "
        super().__init__(command_prefix="!standup ", intents=intents, help_command=None)

        self.scheduler = AsyncIOScheduler()
        self.session_manager = SessionManager()

    async def setup_hook(self) -> None:
        await init_db()
        await self.add_cog(StandupCog(self))

        # Schedule Daily Standup DMs
        self.scheduler.add_job(
            self.trigger_standups,
            CronTrigger(
                hour=Config.STANDUP_TIME_HOUR, minute=Config.STANDUP_TIME_MINUTE
            ),
            id="daily_standup",
            replace_existing=True,
        )

        # Schedule Daily Report
        self.scheduler.add_job(
            self.post_daily_report,
            CronTrigger(hour=Config.REPORT_TIME_HOUR, minute=Config.REPORT_TIME_MINUTE),
            id="daily_report",
            replace_existing=True,
        )

        self.scheduler.start()
        logger.info("Scheduler started.")

    async def on_ready(self) -> None:
        if self.user:
            logger.info(f"Logged in as {self.user} (ID: {self.user.id})")

    async def on_message(self, message: discord.Message) -> None:
        if message.author.bot:
            return

        # Check for DM
        if isinstance(message.channel, discord.DMChannel):
            # Check if it's a command first.
            ctx = await self.get_context(message)
            if ctx.valid:
                await self.process_commands(message)
                return

            # Otherwise treat as standup answer
            user_id = message.author.id
            resp, complete = await self.session_manager.handle_message(
                user_id, message.content
            )

            if resp:
                await message.channel.send(resp)
                if complete:
                    logger.info(f"Standup completed for {message.author.name}")
            return  # Stop processing

        await self.process_commands(message)

    async def trigger_standups(self) -> None:
        """Sends standup prompt to all active users."""
        logger.info("Triggering daily standups.")
        users = await get_active_users()
        for user_row in users:
            user_id = user_row["discord_id"]
            try:
                user = await self.fetch_user(user_id)
                msg = self.session_manager.start_session(user_id)
                await user.send(msg)
            except Exception as e:
                logger.error(f"Failed to send DM to {user_id}: {e}")

    async def post_daily_report(self) -> None:
        """Posts the daily standup report to the configured channel."""
        logger.info("Posting daily report.")

        # Get channel ID from DB or Config
        channel_id_str = await get_config_value("channel_id")
        channel_id = (
            int(channel_id_str) if channel_id_str else Config.STANDUP_CHANNEL_ID
        )

        if not channel_id:
            logger.warning("No standup channel configured.")
            return

        # Try to get channel, if not cached fetch it
        channel = self.get_channel(channel_id)
        if not channel:
            try:
                channel = await self.fetch_channel(channel_id)
            except Exception as e:
                logger.error(f"Could not fetch channel {channel_id}: {e}")
                return

        standups = await get_todays_standups()
        if not standups:
            if isinstance(channel, discord.TextChannel):
                await channel.send("No standups recorded today.")
            return

        embed = discord.Embed(
            title=f"Daily Standup Report - {datetime.now().strftime('%Y-%m-%d')}",
            color=discord.Color.blue(),
        )

        for s in standups:
            username = s["username"]
            q1 = s["q1"] or "N/A"
            q2 = s["q2"] or "N/A"
            q3 = s["q3"] or "N/A"

            embed.add_field(
                name=f"👤 {username}",
                value=f"**Yesterday:** {q1}\n**Today:** {q2}\n**Blockers:** {q3}",
                inline=False,
            )

        if isinstance(channel, discord.TextChannel):
            await channel.send(embed=embed)
