# Standup Facilitator Bot

A Discord bot to facilitate daily standup meetings. It sends DMs to team members with standup prompts, collects answers, and posts a formatted summary to a designated channel.

## Features

- **Automated DMs:** Sends daily prompts to registered users.
- **Answer Collection:** Collects answers for "Yesterday", "Today", and "Blockers".
- **Summary Report:** Posts a consolidated report to a specific channel.
- **Manual Triggers:** Admin commands to trigger standups or reports manually.

## Setup

1.  **Clone the repository:**
    ```bash
    git clone <repository_url>
    cd 031-standup-facilitator-bot
    ```

2.  **Install Dependencies:**
    ```bash
    make install
    ```

3.  **Configuration:**
    Copy `.env.example` to `.env` and fill in your Discord bot token and channel ID.
    ```bash
    cp .env.example .env
    ```

4.  **Run the Bot:**
    ```bash
    make run
    ```

## Development

- **Run Tests:** `make test`
- **Lint Code:** `make lint`
- **Format Code:** `make format`

## Commands

- `!standup join`: Register yourself for daily standup DMs.
- `!standup leave`: Stop receiving standup DMs.
- `!standup trigger`: Manually trigger the DM process (admin/testing).
- `!standup report`: Manually post the standup summary to the channel.

## Tech Stack

- Python 3.10+
- discord.py
- aiohttp
- APScheduler
- aiosqlite
