import asyncio
import logging

from src.bot import StandupBot
from src.config import Config

# Configure logging
logging.basicConfig(
    level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)


async def main() -> None:
    bot = StandupBot()
    async with bot:
        await bot.start(Config.DISCORD_TOKEN)


if __name__ == "__main__":
    if not Config.DISCORD_TOKEN:
        print("Error: DISCORD_TOKEN not found in environment variables.")
        exit(1)

    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        print("Bot stopped by user.")
