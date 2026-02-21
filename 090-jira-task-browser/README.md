# Jira Task Browser

Browse, search, and update Jira tasks from Raycast.

## Features

- **Search Issues**: Search by text or JQL.
- **View Details**: View issue summary, status, assignee, and description.
- **Log Work**: Log work time and comments on issues.
- **Transition Status**: Change issue status (e.g., To Do -> In Progress).
- **Open in Browser**: Quickly open the issue in your default browser.

## Configuration

This extension requires a Jira Cloud instance and OAuth 2.0 credentials.

1.  **Jira Domain**: Your Atlassian domain (e.g., `your-domain`).
2.  **Client ID**: OAuth 2.0 Client ID from [Atlassian Developer Console](https://developer.atlassian.com/console/myapps/).
3.  **Client Secret**: OAuth 2.0 Client Secret.

## Development

```bash
npm install
npm run dev
```

## Testing

```bash
make test
```
