import logging
from typing import Any, Dict, List

import discord

logger = logging.getLogger(__name__)


class PollView(discord.ui.View):
    def __init__(self, bot: Any, poll_id: int, poll_data: Dict[str, Any]) -> None:
        super().__init__(timeout=None)  # Persistent view
        self.bot = bot
        self.poll_id = poll_id
        self.poll_data = poll_data
        self.options: List[str] = poll_data["options"]
        self.poll_type: str = poll_data["poll_type"]

        self._setup_components()

    def _setup_components(self) -> None:
        if self.poll_type == "ranked":
            button: discord.ui.Button[Any] = discord.ui.Button(
                label="Vote (Ranked)",
                style=discord.ButtonStyle.primary,
                custom_id=f"poll:{self.poll_id}:vote_ranked",
            )
            button.callback = self.vote_ranked_callback  # type: ignore
            self.add_item(button)

        elif self.poll_type == "yesno":
            for idx, label in enumerate(["Yes", "No"]):
                style = (
                    discord.ButtonStyle.success
                    if idx == 0
                    else discord.ButtonStyle.danger
                )
                button = discord.ui.Button(
                    label=label,
                    style=style,
                    custom_id=f"poll:{self.poll_id}:option:{idx}",
                )
                button.callback = self.vote_callback  # type: ignore
                self.add_item(button)

        else:  # Standard
            if len(self.options) <= 5:
                for idx, label in enumerate(self.options):
                    button = discord.ui.Button(
                        label=label,
                        style=discord.ButtonStyle.secondary,
                        custom_id=f"poll:{self.poll_id}:option:{idx}",
                    )
                    button.callback = self.vote_callback  # type: ignore
                    self.add_item(button)
            else:
                select: discord.ui.Select[Any] = discord.ui.Select(
                    placeholder="Select an option...",
                    min_values=1,
                    max_values=1,
                    custom_id=f"poll:{self.poll_id}:select",
                    options=[
                        discord.SelectOption(label=opt[:100], value=str(idx))
                        for idx, opt in enumerate(self.options)
                    ],
                )
                select.callback = self.vote_select_callback  # type: ignore
                self.add_item(select)

    async def vote_callback(self, interaction: discord.Interaction) -> None:
        custom_id: str = interaction.data["custom_id"]  # type: ignore
        try:
            _, _, _, idx_str = custom_id.split(":")
            choice_idx = int(idx_str)
            await self._record_vote(interaction, [choice_idx])
        except Exception as e:
            logger.error(f"Error processing vote: {e}")
            await interaction.response.send_message(
                "Error recording vote.", ephemeral=True
            )

    async def vote_select_callback(self, interaction: discord.Interaction) -> None:
        values: List[str] = interaction.data["values"]  # type: ignore
        try:
            choices = [int(v) for v in values]
            await self._record_vote(interaction, choices)
        except Exception as e:
            logger.error(f"Error processing select vote: {e}")
            await interaction.response.send_message(
                "Error recording vote.", ephemeral=True
            )

    async def vote_ranked_callback(self, interaction: discord.Interaction) -> None:
        await interaction.response.send_message(
            "Please rank your choices (1st to 3rd):",
            view=RankedVoteView(self.bot, self.poll_id, self.options),
            ephemeral=True,
        )

    async def _record_vote(
        self, interaction: discord.Interaction, choices: List[int]
    ) -> None:
        db = self.bot.db
        user_id = interaction.user.id

        success = await db.add_vote(self.poll_id, user_id, choices)

        if success:
            await interaction.response.send_message("Vote recorded!", ephemeral=True)
        else:
            await interaction.response.send_message(
                "Poll is closed or error occurred.", ephemeral=True
            )


class RankedVoteView(discord.ui.View):
    def __init__(self, bot: Any, poll_id: int, options: List[str]) -> None:
        super().__init__(timeout=180)
        self.bot = bot
        self.poll_id = poll_id
        self.options = options
        self.num_ranks = min(3, len(options))

        # We need to manually assign callbacks
        for i in range(self.num_ranks):
            select: discord.ui.Select[Any] = discord.ui.Select(
                placeholder=f"Rank {i+1} Choice",
                options=[
                    discord.SelectOption(label=opt[:100], value=str(idx))
                    for idx, opt in enumerate(options)
                ],
                custom_id=f"rank_{i}",
                min_values=1,
                max_values=1,
            )
            # Assign a callback that just defers
            select.callback = self.select_callback  # type: ignore
            self.add_item(select)

        submit_btn: discord.ui.Button[Any] = discord.ui.Button(
            label="Submit Vote", style=discord.ButtonStyle.primary
        )
        submit_btn.callback = self.submit_callback  # type: ignore
        self.add_item(submit_btn)

    async def select_callback(self, interaction: discord.Interaction) -> None:
        # Acknowledge the selection
        await interaction.response.defer()

    async def submit_callback(self, interaction: discord.Interaction) -> None:
        choices: List[int] = []
        seen = set()

        # Iterate over Select items
        for item in self.children:
            if isinstance(item, discord.ui.Select):
                if item.values:
                    val = int(item.values[0])
                    if val in seen:
                        await interaction.response.send_message(
                            "You selected the same option for multiple ranks!",
                            ephemeral=True,
                        )
                        return
                    seen.add(val)
                    choices.append(val)

        if len(choices) < 1:
            await interaction.response.send_message(
                "Please select at least your first choice.", ephemeral=True
            )
            return

        db = self.bot.db
        user_id = interaction.user.id
        success = await db.add_vote(self.poll_id, user_id, choices)

        if success:
            await interaction.response.send_message(
                "Ranked vote recorded!", ephemeral=True
            )
        else:
            await interaction.response.send_message(
                "Poll is closed or error occurred.", ephemeral=True
            )
