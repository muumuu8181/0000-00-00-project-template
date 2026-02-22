# Regex Tester

Interactive regex tester: test pattern against multi-line text, show match highlights, capture groups breakdown, explain pattern in plain English, and share via URL.

## Tech Stack
- TypeScript
- Next.js 15
- Tailwind CSS
- Playwright

## Setup
1. Clone the repo.
2. `cd 232-regex-tester-webapp`
3. `npm install`
4. `npm run dev`

## Usage
- Enter a regex pattern.
- Enter flags.
- Enter test string.
- See highlights and match info.
- Click "Share URL" to copy a link with the current state.

## Testing
`make test` or `npx playwright test`

## Environment Variables
See `.env.example`.
