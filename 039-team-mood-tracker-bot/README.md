# Team Mood Tracker Bot

A Discord bot to anonymously collect daily team mood (1-5 scale) and comments, aggregating weekly trends and alerting team leads on sustained low scores.

## Features

- **Anonymous Daily Mood Tracking**: Users can log their mood (1-5) and an optional comment using `/mood`.
- **Anonymity**: User IDs are hashed daily to prevent tracking while preventing duplicate daily entries.
- **Weekly Summaries**: A weekly trend chart is posted to a configured channel.
- **Low Mood Alerts**: Alerts a configured role if the 3-day average mood drops below a threshold (default 2.5).

## Setup

1.  **Prerequisites**: Python 3.12+
2.  **Installation**:
    ```bash
    make install
    ```
3.  **Configuration**:
    - Copy `.env.example` to `.env`
    - Fill in `DISCORD_TOKEN`, `daily_salt_secret`, etc.
4.  **Run**:
    ```bash
    make run
    ```

## Development

- **Test**: `make test`
- **Lint**: `make lint`
- **Format**: `make format`

## Tech Stack

- Python 3.12+
- discord.py
- aiosqlite (Async SQLite)
- APScheduler
- matplotlib
