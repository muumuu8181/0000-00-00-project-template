# GitHub Quick Actions

Quick GitHub actions from Raycast: open PRs, create issues, search repos, check notification inbox, and view CI status — without opening a browser.

## Features

- **Open Pull Requests**: View and open your pull requests.
- **Create Issue**: Quickly create a new issue in a repository.
- **Search Repositories**: Search for repositories and open them.
- **Notifications**: Check your GitHub notification inbox.
- **CI Status**: View the latest workflow runs for a repository.

## Setup

1.  Clone the repository.
2.  Install dependencies: `npm install`.
3.  Copy `.env.example` to `.env` and fill in your GitHub PAT.
    - Note: Raycast extensions typically use Raycast's built-in OAuth or preferences, but for this standalone implementation, we might use environment variables or Raycast preferences mechanism in the code.
    - **Important**: This extension uses Raycast's Preferences API for the token. You will be prompted to enter it when you run the command.

## Development

-   `npm install`: Install dependencies.
-   `npm run dev`: Start the development server.
-   `make test`: Run tests.
-   `make lint`: Run linter.

## License

MIT
