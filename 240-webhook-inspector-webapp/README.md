# Webhook Inspector Webapp

A robust tool to generate unique URLs, receive webhooks, inspect full request details (headers, body, query params), and replay requests.

## Features

- **Instant Webhook URLs**: Generate a unique URL with one click.
- **Real-time Inspection**: Watch requests arrive in real-time (polling every 3s).
- **Deep Inspection**: View full headers, parsed JSON body, raw body, and query parameters.
- **Replay Requests**: Resend captured requests to the same endpoint or a different target URL for debugging.
- **Persistent Storage**: Uses SQLite for lightweight, file-based persistence.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: SQLite (better-sqlite3)
- **Testing**: Playwright (E2E)

## Setup

1.  **Install Dependencies**:
    ```bash
    make install
    ```

2.  **Run Development Server**:
    ```bash
    make dev
    ```
    Open [http://localhost:3000](http://localhost:3000) in your browser.

3.  **Run Tests**:
    ```bash
    make test
    ```

## Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

- `NEXT_PUBLIC_API_URL`: Optional base URL override.

## Usage

1.  Click "Create New Webhook" on the landing page.
2.  Copy the "Webhook URL" from the top bar.
3.  Send a POST request to that URL:
    ```bash
    curl -X POST -H "Content-Type: application/json" -d '{"hello":"world"}' <WEBHOOK_URL>
    ```
4.  See the request appear in the sidebar.
5.  Click the request to view details.
6.  Click the "Replay" icon to resend the request.

## License

MIT
