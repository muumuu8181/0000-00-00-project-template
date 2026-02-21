# Advanced Poll Bot

A Discord bot for creating advanced polls with multi-options, anonymous voting, scheduled end times, ranked-choice voting, and CSV export.

## Features
- **Multi-option Polls**: Create polls with multiple choices.
- **Anonymous Voting**: Votes are stored securely and not publicly displayed until the end (if configured).
- **Scheduled End Times**: Automatically end polls at a specific time.
- **Results Reveal**: Show results when the poll ends.
- **CSV Export**: Export poll results to a CSV file.
- **Ranked-Choice Voting**: Support for Instant Runoff Voting (IRV).
- **Yes/No Mode**: Simplified binary polls.

## Setup

1. Clone the repository.
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Copy `.env.example` to `.env` and fill in your `DISCORD_TOKEN`.
4. Run the bot:
   ```bash
   make dev
   ```

## Development

- Run tests: `make test`
- Lint code: `make lint`
- Format code: `make format`

## License
MIT
