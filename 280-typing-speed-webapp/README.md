# 280-typing-speed-webapp

A modern Typing Speed Test application built with Next.js 15, TypeScript, Tailwind CSS, and Playwright.

## Features

- **Multiple Modes**: Quotes, Code snippets, and Custom text input.
- **Real-time Stats**: Track WPM (Words Per Minute), Accuracy, and Time Elapsed.
- **Visual Feedback**:
  - Highlights correct/incorrect characters.
  - Cursor tracking.
- **Per-Key Heatmap**: Visualizes error frequency per key on a virtual keyboard.
- **Leaderboard**: LocalStorage-based persistence of top scores.
- **Responsive Design**: Built with Tailwind CSS and Shadcn-like UI components.

## Tech Stack

- **Frontend**: Next.js 15 (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS, Lucide React (Icons)
- **State Management**: React Hooks (`useTypingGame`, `useLeaderboard`)
- **Testing**: Playwright (E2E)
- **Tooling**: ESLint, Prettier, PostCSS

## Setup & Installation

1. Navigate to the directory:
   ```bash
   cd 280-typing-speed-webapp
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   # or
   make dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) with your browser.

## Testing

Run End-to-End tests using Playwright:

```bash
make test
# or
npm run test:e2e
```

## Architecture

See [ARCHITECTURE.md](./ARCHITECTURE.md) for detailed component structure and data flow.

## License

MIT
