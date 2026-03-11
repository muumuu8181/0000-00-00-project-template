import discord
from discord.ext import commands
import os
from typing import Optional
from .db import Database
from .planner import convert_to_others, find_common_slots
from .utils import is_valid_timezone

intents = discord.Intents.default()
intents.message_content = True
intents.members = True

bot = commands.Bot(command_prefix="!", intents=intents)
db: Optional[Database] = None


@bot.event
async def on_ready():
    print(f"Logged in as {bot.user}")
    global db
    db_path = os.getenv("DB_PATH", "meeting_planner.db")
    db = Database(db_path)
    await db.init()


@bot.command()
async def register(ctx: commands.Context, timezone: str):
    """Register your timezone. Example: !register US/Pacific"""
    if not is_valid_timezone(timezone):
        await ctx.send(f"Invalid timezone: {timezone}")
        return

    if db:
        await db.set_timezone(ctx.author.id, timezone)
        await ctx.send(f"Registered timezone for {ctx.author.mention}: {timezone}")
    else:
        await ctx.send("Database not initialized.")


@bot.command()
async def convert(ctx: commands.Context, time_str: str, from_tz: Optional[str] = None):
    """
    Convert a time to all users' timezones.
    Usage: !convert "YYYY-MM-DD HH:mm" [Timezone]
    Example: !convert "2024-05-20 15:00" US/Pacific
    If timezone is omitted, uses your registered timezone.
    """
    if not ctx.guild:
        await ctx.send("This command only works in servers.")
        return

    if not db:
        await ctx.send("Database not initialized.")
        return

    if from_tz is None:
        # We need to type-check db usage
        # db is confirmed not None above
        user_tz = await db.get_timezone(ctx.author.id)
        if not user_tz:
            await ctx.send(
                "Please register your timezone first with !register <timezone>, or provide a timezone."
            )
            return
        from_tz = user_tz

    if not is_valid_timezone(from_tz):
        await ctx.send(f"Invalid source timezone: {from_tz}")
        return

    # Get all users
    user_timezones = await db.get_all_timezones()
    if not user_timezones:
        await ctx.send("No users registered.")
        return

    try:
        results = convert_to_others(time_str, from_tz, user_timezones)

        response = [f"**Time Conversion ({time_str} {from_tz})**"]
        for uid, converted_time in results.items():
            member = ctx.guild.get_member(uid)
            if not member:
                try:
                    member = await ctx.guild.fetch_member(uid)
                except Exception:
                    member = None

            # If member not found (e.g. left server), maybe skip or show ID?
            name = member.display_name if member else f"User {uid}"
            response.append(f"{name}: {converted_time}")

        await ctx.send("\n".join(response))
    except ValueError as e:
        await ctx.send(f"Error: {str(e)}")
    except Exception as e:
        await ctx.send(f"An unexpected error occurred: {str(e)}")


@bot.command()
async def availability(ctx: commands.Context, date_str: str):
    """
    Find common availability slots (9am-5pm) for all users on a given date.
    Example: !availability 2024-05-20
    """
    if not db:
        await ctx.send("Database not initialized.")
        return

    user_timezones = await db.get_all_timezones()
    if not user_timezones:
        await ctx.send("No users registered.")
        return

    try:
        # Check overlap
        slots = find_common_slots(date_str, user_timezones)

        if slots:
            response = [f"**Common Slots on {date_str} (UTC base):**"]
            for slot in slots:
                response.append(f"- {slot}")
            await ctx.send("\n".join(response))
        else:
            await ctx.send(
                f"No common slots found on {date_str} between 9am and 5pm for all users."
            )

    except ValueError as e:
        await ctx.send(f"Error: {str(e)}")
    except Exception as e:
        await ctx.send(f"An unexpected error occurred: {str(e)}")
