import io
import logging
import os
import time
from typing import Literal, Optional

import discord
from discord import app_commands
from discord.ext import commands
from dotenv import load_dotenv

from src.db import Database
from src.logic import VotingSystem
from src.scheduler import SchedulerService
from src.views import PollView

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("bot")


class PollBot(commands.Bot):
    def __init__(self) -> None:
        intents = discord.Intents.default()
        super().__init__(command_prefix="!", intents=intents)
        self.db = Database(os.getenv("DB_PATH", "polls.db"))
        self.scheduler = SchedulerService()

    async def setup_hook(self) -> None:
        await self.db.init_db()
        self.scheduler.start()

        # Load active polls to reschedule and re-register views
        polls = await self.db.get_active_polls()
        for poll in polls:
            # Re-register view for persistence
            self.add_view(PollView(self, poll["id"], poll))

            # Reschedule end time if set
            if poll["end_time"]:
                now = time.time()
                if poll["end_time"] > now:
                    self.scheduler.schedule_poll_end(
                        poll["id"], poll["end_time"], self.end_poll_callback
                    )
                else:
                    self.loop.create_task(self.end_poll_callback(poll["id"]))

        # Sync commands
        guild_id = os.getenv("GUILD_ID")
        if guild_id:
            guild = discord.Object(id=guild_id)
            self.tree.copy_global_to(guild=guild)
            await self.tree.sync(guild=guild)
        else:
            await self.tree.sync()

    async def end_poll_callback(self, poll_id: int) -> None:
        logger.info(f"Ending poll {poll_id}")
        await self.db.close_poll(poll_id)

        poll = await self.db.get_poll(poll_id)
        if not poll:
            return

        votes = await self.db.get_votes(poll_id)
        results = VotingSystem.calculate_results(poll, votes)

        # Format results
        result_text = "## Poll Ended!\n"
        result_text += f"**Question:** {poll['question']}\n\n"

        if results["winner"]:
            result_text += f"🏆 **Winner:** {', '.join(results['winner'])}\n"
        else:
            result_text += "No winner or tie.\n"

        result_text += "\n**Results:**\n"
        for opt, count in results["counts"].items():
            result_text += f"{opt}: {count}\n"

        result_text += f"\nTotal Votes: {results['total_votes']}"

        channel = self.get_channel(poll["channel_id"])
        # channel could be None or a type that doesn't have fetch_message
        if channel and isinstance(channel, discord.abc.Messageable):
            try:
                message = await channel.fetch_message(poll["message_id"])

                # Update original embed to say [CLOSED]
                if message.embeds:
                    embed = message.embeds[0]
                    embed.title = f"[CLOSED] {embed.title}"
                    embed.color = discord.Color.red()
                    await message.edit(embed=embed, view=None)
                else:
                    await message.edit(view=None)

                await message.reply(result_text)

            except discord.NotFound:
                logger.warning(f"Message for poll {poll_id} not found.")
            except Exception as e:
                logger.error(f"Error updating poll message: {e}")


bot = PollBot()


@bot.tree.command(name="poll", description="Create a new poll")
@app_commands.describe(
    question="The poll question",
    options="Options separated by | (pipe) or , (comma)",
    poll_type="Type of poll: standard, ranked, yesno",
    duration="Duration in minutes (optional)",
    anonymous="Hide voter names in CSV export (default False)",
)
async def create_poll(
    interaction: discord.Interaction,
    question: str,
    options: Optional[str] = None,
    poll_type: Literal["standard", "ranked", "yesno"] = "standard",
    duration: Optional[float] = None,
    anonymous: bool = False,
) -> None:
    if not interaction.channel_id:
        await interaction.response.send_message(
            "Cannot create poll in this context.", ephemeral=True
        )
        return

    ptype = poll_type

    if ptype == "yesno":
        opts_list = ["Yes", "No"]
    else:
        if not options:
            await interaction.response.send_message(
                "Options are required for this poll type.", ephemeral=True
            )
            return

        if "|" in options:
            opts_list = [o.strip() for o in options.split("|") if o.strip()]
        else:
            opts_list = [o.strip() for o in options.split(",") if o.strip()]

        if len(opts_list) < 2:
            await interaction.response.send_message(
                "At least 2 options are required.", ephemeral=True
            )
            return

    end_time = None
    if duration:
        end_time = time.time() + (duration * 60)

    await interaction.response.defer()

    embed = discord.Embed(
        title=question,
        description="React or click below to vote!",
        color=discord.Color.blue(),
    )

    embed.add_field(name="Type", value=ptype.capitalize(), inline=True)
    if end_time:
        embed.add_field(name="Ends", value=f"<t:{int(end_time)}:R>", inline=True)
    embed.add_field(name="Anonymous", value=str(anonymous), inline=True)

    desc = ""
    for i, opt in enumerate(opts_list):
        desc += f"**{i+1}.** {opt}\n"
    embed.description = desc

    poll_id = await bot.db.create_poll(
        channel_id=interaction.channel_id,
        message_id=0,
        creator_id=interaction.user.id,
        question=question,
        options=opts_list,
        poll_type=ptype,
        end_time=end_time,
        is_anonymous=anonymous,
    )

    poll_data = {
        "id": poll_id,
        "options": opts_list,
        "poll_type": ptype,
        "question": question,
        "end_time": end_time,
        "is_anonymous": anonymous,
    }

    view = PollView(bot, poll_id, poll_data)

    message = await interaction.followup.send(embed=embed, view=view, wait=True)

    await bot.db.update_poll_message_id(poll_id, message.id)

    if end_time:
        bot.scheduler.schedule_poll_end(poll_id, end_time, bot.end_poll_callback)


@bot.tree.command(name="endpoll", description="End a poll immediately")
@app_commands.describe(poll_id="The ID of the poll")
async def end_poll(interaction: discord.Interaction, poll_id: int) -> None:
    if not interaction.guild:
        await interaction.response.send_message(
            "This command can only be used in a server.", ephemeral=True
        )
        return

    poll = await bot.db.get_poll(poll_id)
    if not poll:
        await interaction.response.send_message("Poll not found.", ephemeral=True)
        return

    # Check permissions. Ensure user is Member
    member = interaction.user
    if not isinstance(member, discord.Member):
        return

    if poll["creator_id"] != member.id and not member.guild_permissions.administrator:
        await interaction.response.send_message(
            "You are not the creator of this poll.", ephemeral=True
        )
        return

    if not poll["is_active"]:
        await interaction.response.send_message(
            "Poll is already closed.", ephemeral=True
        )
        return

    await interaction.response.defer()

    bot.scheduler.cancel_poll_end(poll_id)

    await bot.end_poll_callback(poll_id)
    await interaction.followup.send(f"Poll {poll_id} ended.")


@bot.tree.command(name="export", description="Export poll results to CSV")
async def export_poll(interaction: discord.Interaction, poll_id: int) -> None:
    if not interaction.guild:
        await interaction.response.send_message(
            "This command can only be used in a server.", ephemeral=True
        )
        return

    poll = await bot.db.get_poll(poll_id)
    if not poll:
        await interaction.response.send_message("Poll not found.", ephemeral=True)
        return

    member = interaction.user
    if not isinstance(member, discord.Member):
        return

    if poll["creator_id"] != member.id and not member.guild_permissions.administrator:
        await interaction.response.send_message(
            "You are not the creator of this poll.", ephemeral=True
        )
        return

    votes = await bot.db.get_votes(poll_id)
    csv_data = VotingSystem.export_csv(poll, votes)

    # Use BytesIO for file
    file = discord.File(
        io.BytesIO(csv_data.encode("utf-8")), filename=f"poll_{poll_id}_results.csv"
    )
    await interaction.response.send_message(
        f"Results for poll {poll_id}:", file=file, ephemeral=True
    )


if __name__ == "__main__":
    token = os.getenv("DISCORD_TOKEN")
    if not token or token == "your_token_here":
        print("Error: DISCORD_TOKEN not found in environment.")
    else:
        bot.run(token)
