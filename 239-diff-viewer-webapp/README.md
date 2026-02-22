# Diff Viewer Webapp

A web-based text and code diff viewer with side-by-side and unified modes, syntax highlighting, and permalink sharing.

## Features

- **Side-by-side Diff**: Compare files in split view.
- **Unified Diff**: Compare files in a single unified view.
- **Syntax Highlighting**: Supports multiple languages (JS, TS, JSON, HTML, Python, etc.).
- **Permalinks**: State is stored in the URL, allowing easy sharing of diffs.
- **Responsive Design**: Works on desktop and mobile.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Diff Logic**: `diff` library
- **Syntax Highlighting**: `react-syntax-highlighter`
- **Testing**: Playwright

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run development server:
   ```bash
   npm run dev
   ```

3. Open [http://localhost:3000](http://localhost:3000).

## Testing

Run E2E tests with Playwright:

```bash
npx playwright test
```

Or via Makefile:

```bash
make test
```

## Environment Variables

See `.env.example` for available environment variables.
