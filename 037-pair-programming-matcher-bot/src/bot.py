import discord
from discord.ext import commands  # type: ignore
from apscheduler.schedulers.asyncio import AsyncIOScheduler  # type: ignore
import os
import logging
from dotenv import load_dotenv

from .database import Database
from .matcher import create_matches

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Load environment variables
load_dotenv()
TOKEN = os.getenv("DISCORD_TOKEN")
DB_PATH = os.getenv("DB_PATH", "matchmaker.db")

# Bot setup
intents = discord.Intents.default()
intents.message_content = True
bot = commands.Bot(command_prefix="!", intents=intents)

# Database instance
db = Database(DB_PATH)

# Scheduler
scheduler = AsyncIOScheduler()


@bot.event
async def on_ready() -> None:
    logger.info(f"Logged in as {bot.user}")
    await db.init_db()
    scheduler.start()
    logger.info("Scheduler started.")


@bot.command()
async def join(ctx: commands.Context) -> None:
    """Opt-in for matchmaking."""
    try:
        await db.add_user(ctx.author.id)
        await db.update_activity(ctx.author.id, True)
        await ctx.send(f"{ctx.author.mention}, you have joined the matchmaking pool!")
    except Exception as e:
        logger.error(f"Error in join: {e}")
        await ctx.send("An error occurred while joining.")


@bot.command()
async def leave(ctx: commands.Context) -> None:
    """Opt-out of matchmaking."""
    try:
        await db.update_activity(ctx.author.id, False)
        await ctx.send(f"{ctx.author.mention}, you have left the matchmaking pool.")
    except Exception as e:
        logger.error(f"Error in leave: {e}")
        await ctx.send("An error occurred while leaving.")


@bot.command()
async def add_skill(ctx: commands.Context, skill: str) -> None:
    """Add a skill to your profile. Usage: !add_skill Python"""
    try:
        await db.add_skill(ctx.author.id, skill)
        await ctx.send(f"Added skill '{skill}' to your profile.")
    except Exception as e:
        logger.error(f"Error adding skill: {e}")
        await ctx.send("Could not add skill. Maybe it already exists?")


@bot.command()
async def remove_skill(ctx: commands.Context, skill: str) -> None:
    """Remove a skill from your profile."""
    try:
        await db.remove_skill(ctx.author.id, skill)
        await ctx.send(f"Removed skill '{skill}' from your profile.")
    except Exception as e:
        logger.error(f"Error removing skill: {e}")
        await ctx.send("Could not remove skill.")


@bot.command()
async def status(ctx: commands.Context) -> None:
    """Check your current status and skills."""
    user = await db.get_user(ctx.author.id)
    if not user:
        await ctx.send("You are not registered. Use !join to start.")
        return

    skills = await db.get_skills(user["id"])
    status_msg = "Active" if user["is_active"] else "Inactive"
    await ctx.send(
        f"**{ctx.author.name}**\nStatus: {status_msg}\nSkills: {', '.join(skills)}"
    )


@bot.command()
@commands.has_permissions(administrator=True)
async def match(ctx: commands.Context) -> None:
    """Manually trigger matchmaking (Admin only)."""
    await ctx.send("Starting matchmaking process...")
    await run_matching()
    await ctx.send("Matchmaking complete!")


async def run_matching() -> None:
    """Core matchmaking logic."""
    logger.info("Running scheduled matching...")

    active_users = await db.get_active_users()
    if len(active_users) < 2:
        logger.info("Not enough active users for matching.")
        return

    # Gather histories
    histories = {}
    for user in active_users:
        histories[user["id"]] = await db.get_history(user["id"])

    # Create matches
    pairs = create_matches(active_users, histories)

    for u1, u2 in pairs:
        # Record match
        await db.record_match(u1["id"], u2["id"])

        # Notify users
        try:
            user1_obj = await bot.fetch_user(u1["discord_id"])
            user2_obj = await bot.fetch_user(u2["discord_id"])

            msg = f"You have been matched with {user2_obj.name}! Skills: {', '.join(u2['skills'])}"
            await user1_obj.send(msg)

            msg = f"You have been matched with {user1_obj.name}! Skills: {', '.join(u1['skills'])}"
            await user2_obj.send(msg)

            logger.info(f"Matched {u1['discord_id']} with {u2['discord_id']}")
        except Exception as e:
            logger.error(
                f"Failed to notify users {u1['discord_id']} and {u2['discord_id']}: {e}"
            )


# Schedule weekly matching (e.g., every Monday at 9am UTC)
scheduler.add_job(run_matching, "cron", day_of_week="mon", hour=9, timezone="UTC")

if __name__ == "__main__":
    if TOKEN:
        bot.run(TOKEN)
    else:
        logger.error("DISCORD_TOKEN not found in environment variables.")
