# Resource Bookmarker Bot

Save, tag, and retrieve links shared in Discord. React to any message with a bookmark emoji (🔖) to save it; search by keyword or tag via slash commands.

## Features

- **Save Links**: React with 🔖 to save links from messages.
- **Search**: `/search <keyword>` or `/search <tag>` to find saved resources.
- **List**: `/list` to see recent bookmarks.
- **Delete**: `/delete <id>` to remove a bookmark.

## Tech Stack

- Python 3.10+
- discord.py
- SQLite
- aiohttp

## Setup

1. Clone the repository.
2. Copy `.env.example` to `.env` and fill in your Discord token.
3. Install dependencies: `make install`.
4. Run the bot: `make start`.

## Development

- Run tests: `make test`
- Lint code: `make lint`
