# Pair Programming Matcher Bot

Match developers for pair programming sessions based on skills, availability, and previous pairing history. Weekly matchmaking with opt-in/opt-out commands.

## Features

- **Skill-based Matching**: Matches users based on shared skills.
- **Availability Management**: Opt-in or opt-out of weekly matchmaking using commands.
- **History Tracking**: Avoids repeat pairings by tracking history.
- **Weekly Schedule**: Automatic weekly matchmaking.
- **Opt-in/Opt-out**: Commands to join or leave the matchmaking pool.

## Tech Stack

- Python 3.10+
- discord.py
- SQLite (aiosqlite)
- APScheduler

## Setup

1.  Clone the repository.
2.  Install dependencies: `pip install -r requirements.txt`.
3.  Set up environment variables: `cp .env.example .env`.
4.  Run the bot: `python src/bot.py`.

## Commands

- `!join`: Opt-in for matchmaking.
- `!leave`: Opt-out of matchmaking.
- `!add_skill <skill>`: Add a skill to your profile.
- `!remove_skill <skill>`: Remove a skill.
- `!status`: View your current profile.
- `!match`: (Admin) Trigger matchmaking manually.

## Development

- Install dev dependencies: `pip install -r requirements-dev.txt`.
- Run tests: `make test`.
- Lint code: `make lint`.
- Format code: `make format`.
