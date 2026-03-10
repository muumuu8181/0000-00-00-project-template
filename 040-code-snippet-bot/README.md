# Code Snippet Bot

A Discord bot to store, retrieve, and share code snippets with syntax highlighting. Supports tagging, searching, forking, and rating snippets.

## Features

- **Store Snippets**: Save code snippets with a title and automatically detected language.
- **Retrieve**: Get snippets by ID with syntax highlighting and tags. Handles long snippets by sending as files.
- **Search**: Search snippets by title, code content, or tags.
- **Tag**: Add tags to snippets for better organization.
- **Fork**: Create a copy of a snippet to modify.
- **Rate**: Rate snippets on a scale of 1-5.
- **Syntax Highlighting**: Uses `Pygments` for language detection and validation.

## Tech Stack

- Python 3.10+
- [discord.py](https://github.com/Rapptz/discord.py)
- [aiosqlite](https://github.com/omnilib/aiosqlite) (Async SQLite)
- [Pygments](https://pygments.org/)

## Setup

1.  **Clone the repository**:
    ```bash
    git clone <repository_url>
    cd 040-code-snippet-bot
    ```

2.  **Install dependencies**:
    ```bash
    make install
    ```

3.  **Configure Environment**:
    Copy `.env.example` to `.env` and add your Discord Bot Token.
    ```bash
    cp .env.example .env
    # Edit .env and set DISCORD_TOKEN
    ```

4.  **Run the Bot**:
    ```bash
    # Run the bot in development mode
    make dev
    # Or directly:
    python3 -m src.bot
    ```

## Commands

- `/snippet add <code> [language] [title]`: Add a new snippet. Language is optional (auto-detected).
- `/snippet get <id>`: Retrieve a snippet and its tags.
- `/snippet search <query>`: Search for snippets by content, title, or tag.
- `/snippet tag <id> <tag>`: Add a tag to an existing snippet.
- `/snippet fork <id>`: Fork a snippet to your ownership.
- `/snippet rate <id> <score>`: Rate a snippet (1-5).

## Development

### Running Tests
```bash
make test
```

### Linting & Formatting
```bash
make lint
make format
```

## License

MIT
