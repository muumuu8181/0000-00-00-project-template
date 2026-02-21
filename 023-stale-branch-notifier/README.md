# Stale Branch Notifier

This tool scans all branches in a GitHub repository and notifies via PR comment or GitHub Issue when branches haven't been updated for a configurable number of days. It also supports auto-closing stale branches (in dry-run mode for safety).

## Features

- Scans all branches for stale status.
- Configurable stale days threshold.
- Notifies via GitHub Issue or PR comment.
- Dry-run mode for safe testing.
- Auto-close functionality (simulated in dry-run).

## Tech Stack

- TypeScript
- GitHub Actions
- Octokit
- Cron Schedule

## Installation

```bash
npm install
```

## Usage

Set up the environment variables in a `.env` file (see `.env.example`).

```bash
npm start
```

## Environment Variables

- `GITHUB_TOKEN`: Your GitHub Personal Access Token.
- `REPO_OWNER`: The owner of the repository.
- `REPO_NAME`: The name of the repository.
- `STALE_DAYS`: Number of days to consider a branch stale (default: 30).
- `DRY_RUN`: Set to `true` to enable dry-run mode (default: `false`).

## Testing

```bash
npm test
```
