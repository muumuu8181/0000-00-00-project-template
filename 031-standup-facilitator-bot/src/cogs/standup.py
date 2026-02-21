from __future__ import annotations

from typing import TYPE_CHECKING

import discord
from discord.ext import commands

from src.config import Config
from src.db import (
    add_user,
    remove_user,
    set_config_value,
)

if TYPE_CHECKING:
    from src.bot import StandupBot


class StandupCog(commands.Cog):
    def __init__(self, bot: StandupBot):
        self.bot = bot

    @commands.command(name="join")
    async def join(self, ctx: commands.Context) -> None:
        """Register for daily standup DMs."""
        await add_user(ctx.author.id, ctx.author.name)
        await ctx.send(f"✅ {ctx.author.mention}, you have joined the daily standup.")

    @commands.command(name="leave")
    async def leave(self, ctx: commands.Context) -> None:
        """Stop receiving standup DMs."""
        await remove_user(ctx.author.id)
        await ctx.send(
            f"👋 {ctx.author.mention}, you have been removed from the daily standup."
        )

    @commands.command(name="channel")
    @commands.has_permissions(administrator=True)
    async def set_channel(
        self, ctx: commands.Context, channel: discord.TextChannel | None = None
    ) -> None:
        """Set the channel for standup reports (Admin only)."""
        target_channel = channel or ctx.channel
        if not isinstance(target_channel, discord.TextChannel):
            await ctx.send("❌ Please specify a valid text channel.")
            return

        await set_config_value("channel_id", str(target_channel.id))
        Config.STANDUP_CHANNEL_ID = target_channel.id
        await ctx.send(
            f"✅ Standup reports will be posted to {target_channel.mention}."
        )

    @commands.command(name="trigger")
    @commands.has_permissions(administrator=True)
    async def trigger(self, ctx: commands.Context) -> None:
        """Manually trigger the standup DM process (Admin only)."""
        await ctx.send("🚀 Triggering standup DMs...")
        await self.bot.trigger_standups()

    @commands.command(name="report")
    @commands.has_permissions(administrator=True)
    async def report(self, ctx: commands.Context) -> None:
        """Manually post the standup report (Admin only)."""
        await ctx.send("📊 Posting daily report...")
        await self.bot.post_daily_report()
