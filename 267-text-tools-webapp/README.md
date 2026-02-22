# Text Tools Webapp

A web application providing various text transformation tools.

## Features

- **Case Conversion**: Uppercase, Lowercase, Title Case, etc.
- **Deduplication**: Remove duplicate lines.
- **Sorting**: Sort lines alphabetically or by length.
- **Counting**: Count words, characters, and lines.
- **Extraction**: Extract Emails and URLs.
- **Encoding/Decoding**: Base64, URL, HTML.

## Tech Stack

- **Framework**: Next.js 15
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Testing**: Playwright

## Setup

1.  **Install Dependencies**:
    ```bash
    npm install
    ```

2.  **Environment Variables**:
    Copy `.env.example` to `.env`. No secrets are required by default.

3.  **Run Development Server**:
    ```bash
    npm run dev
    ```

4.  **Run Tests**:
    ```bash
    npx playwright install --with-deps
    npm run test:e2e
    ```

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md).

## License

MIT
