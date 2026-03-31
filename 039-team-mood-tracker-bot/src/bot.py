import datetime
import hashlib
import logging
import os
from typing import Optional

import discord
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.cron import CronTrigger
from discord import app_commands
from discord.ext import commands
from dotenv import load_dotenv

from src.analytics import generate_weekly_trend_image
from src.db import DatabaseManager

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("MoodBot")

load_dotenv()


class MoodBot(commands.Bot):
    def __init__(self) -> None:
        intents = discord.Intents.default()
        super().__init__(command_prefix="!", intents=intents)
        self.db = DatabaseManager(os.getenv("DB_PATH", "moods.db"))
        self.scheduler = AsyncIOScheduler()
        self.daily_salt = os.getenv("DAILY_SALT_SECRET", "default_secret")
        self.low_mood_threshold = float(os.getenv("LOW_MOOD_THRESHOLD", "2.5"))

    async def setup_hook(self) -> None:
        await self.db.init_db()
        self.scheduler.start()

        # Schedule daily check at 18:00 (6 PM)
        self.scheduler.add_job(
            self.daily_check_job, CronTrigger(hour=18, minute=0), id="daily_check"
        )

        # Schedule weekly summary on Friday at 17:00 (5 PM)
        self.scheduler.add_job(
            self.weekly_summary_job,
            CronTrigger(day_of_week="fri", hour=17, minute=0),
            id="weekly_summary",
        )

        await self.tree.sync()
        logger.info("Bot setup complete and commands synced.")

    def get_user_hash(self, user_id: int) -> str:
        today = datetime.date.today().isoformat()
        raw = f"{user_id}:{today}:{self.daily_salt}"
        return hashlib.sha256(raw.encode()).hexdigest()

    async def daily_check_job(self) -> None:
        logger.info("Running daily check job.")
        # Logic: Check average of last 3 days
        # If < threshold, alert admin role in report channel

        # We need to iterate over all guilds we have config for,
        # but the DB config structure is simple (just rows).
        # Since this bot might be in multiple guilds, we should handle that.
        # But for simplicity, let's iterate over guilds the bot is in.

        for guild in self.guilds:
            config = await self.db.get_config(guild.id)
            report_channel_id = config.get("report_channel_id")
            admin_role_id = config.get("admin_role_id")

            if not report_channel_id:
                continue

            avg_score = await self.db.get_recent_average(guild.id, days=3)

            if avg_score > 0 and avg_score < self.low_mood_threshold:
                channel = guild.get_channel(report_channel_id)
                if isinstance(channel, discord.TextChannel):
                    msg = (
                        f"⚠️ **Alert**: Team mood average (last 3 days) is low: "
                        f"**{avg_score:.2f}**."
                    )
                    if admin_role_id:
                        msg += f" <@&{admin_role_id}> please check in."
                    await channel.send(msg)

    async def weekly_summary_job(self) -> None:
        logger.info("Running weekly summary job.")

        for guild in self.guilds:
            config = await self.db.get_config(guild.id)
            report_channel_id = config.get("report_channel_id")

            if report_channel_id:
                stats = await self.db.get_weekly_stats(guild.id)
                if not stats:
                    continue

                image_buf = generate_weekly_trend_image(stats)
                file = discord.File(image_buf, filename="weekly_mood.png")

                channel = guild.get_channel(report_channel_id)
                if isinstance(channel, discord.TextChannel):
                    try:
                        await channel.send("📊 **Weekly Team Mood Summary**", file=file)
                    except Exception as e:
                        logger.error(f"Failed to send summary to guild {guild.id}: {e}")


bot = MoodBot()


@bot.tree.command(name="mood", description="Log your daily mood (1-5)")
@app_commands.describe(
    score="Your mood score from 1 (lowest) to 5 (highest)", comment="Optional comment"
)
async def mood(
    interaction: discord.Interaction, score: int, comment: Optional[str] = None
) -> None:
    if score < 1 or score > 5:
        await interaction.response.send_message(
            "Score must be between 1 and 5.", ephemeral=True
        )
        return

    user_hash = bot.get_user_hash(interaction.user.id)
    # Ensure guild_id is available (it should be for guild commands)
    if not interaction.guild_id:
        await interaction.response.send_message(
            "This command can only be used in a server.", ephemeral=True
        )
        return

    await bot.db.add_mood(interaction.guild_id, user_hash, score, comment)

    await interaction.response.send_message("Mood logged! Thank you.", ephemeral=True)


@bot.tree.command(name="config", description="Configure bot settings (Admin only)")
@app_commands.describe(channel="Channel for reports", role="Role to alert for low mood")
@app_commands.checks.has_permissions(administrator=True)
async def config(
    interaction: discord.Interaction,
    channel: Optional[discord.TextChannel] = None,
    role: Optional[discord.Role] = None,
) -> None:
    if channel is None and role is None:
        await interaction.response.send_message(
            "Please provide at least one setting to update.", ephemeral=True
        )
        return

    # current config fetch is unused but keeping logic structure
    # current = await bot.db.get_config(interaction.guild_id)

    if not interaction.guild_id:
        await interaction.response.send_message(
            "This command can only be used in a server.", ephemeral=True
        )
        return

    new_channel_id = channel.id if channel else None
    new_role_id = role.id if role else None

    await bot.db.update_config(interaction.guild_id, new_channel_id, new_role_id)

    msg = "Configuration updated:\n"
    if channel:
        msg += f"- Report Channel: {channel.mention}\n"
    if role:
        msg += f"- Admin Role: {role.mention}\n"

    await interaction.response.send_message(msg, ephemeral=True)


@config.error
async def config_error(
    interaction: discord.Interaction, error: app_commands.AppCommandError
) -> None:
    if isinstance(error, app_commands.MissingPermissions):
        await interaction.response.send_message(
            "You need Administrator permissions to use this command.", ephemeral=True
        )
    else:
        await interaction.response.send_message(
            f"An error occurred: {str(error)}", ephemeral=True
        )


if __name__ == "__main__":
    token = os.getenv("DISCORD_TOKEN")
    if not token:
        logger.error("DISCORD_TOKEN not found in environment variables.")
    else:
        bot.run(token)
