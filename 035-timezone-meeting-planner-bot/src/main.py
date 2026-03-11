import os
from dotenv import load_dotenv

try:
    from .bot import bot
except ImportError:
    # If run directly without -m, this fails.
    # Attempt absolute import if src is in path, or fail.
    # But bot.py uses relative imports too.
    # So we really should run as module.
    try:
        from src.bot import bot
    except ImportError:
        print("Error: Please run as module from root: python3 -m src.main")
        exit(1)


def main():
    load_dotenv()
    token = os.getenv("DISCORD_TOKEN")
    if not token:
        print("Error: DISCORD_TOKEN not found in environment variables.")
        return

    bot.run(token)


if __name__ == "__main__":
    main()
