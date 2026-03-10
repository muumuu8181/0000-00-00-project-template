# GitHub PR Review Bot

A Discord bot that notifies channels about GitHub Pull Request events, including new review requests, approvals, and status updates. Built with FastAPI and Discord.py.

## Features

- **Review Requests**: Notifies when a PR is opened or review is requested.
- **Approvals**: Sends notifications when a PR is approved.
- **Assignee Mentions**: Pings assignees or requested reviewers on Discord (if mapped).
- **Rich Embeds**: Uses Discord embeds for clean, informative updates.

## Tech Stack

- Python 3.10+
- FastAPI (Webhook Receiver)
- Discord.py (Bot Client)
- PyGitHub (GitHub API Interaction)
- Pytest (Testing)

## Setup

1.  **Clone the repository**:
    ```bash
    git clone <repo_url>
    cd 032-github-pr-review-bot
    ```

2.  **Install Dependencies**:
    ```bash
    make install
    ```

3.  **Environment Variables**:
    Copy `.env.example` to `.env` and fill in the values:
    ```bash
    cp .env.example .env
    ```
    - `DISCORD_TOKEN`: Your Discord Bot Token.
    - `DISCORD_CHANNEL_ID`: The ID of the channel to post notifications to.
    - `GITHUB_WEBHOOK_SECRET`: Secret used to verify GitHub webhooks.
    - `GITHUB_TOKEN`: (Optional) GitHub Personal Access Token for API interactions.

4.  **Run the Bot**:
    ```bash
    make run
    ```

## Development

- **Run Tests**:
    ```bash
    make test
    ```
- **Lint Code**:
    ```bash
    make lint
    ```
- **Format Code**:
    ```bash
    make format
    ```

## License

MIT
