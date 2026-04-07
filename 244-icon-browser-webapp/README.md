# Icon Browser Webapp

A modern, fast, and responsive icon browser for Lucide, Heroicons, and Phosphor icons. Built with Next.js 15, TypeScript, Tailwind CSS, and Playwright.

## Features

- **Search**: Instantly filter thousands of icons by name.
- **Library Filter**: View icons from Lucide, Heroicons, or Phosphor.
- **Size Preview**: Adjust icon size globally with a slider (12px - 96px).
- **Copy & Download**:
  - Copy JSX `<Icon />`
  - Copy raw SVG code
  - Copy icon name
  - Download as `.svg` file
- **Responsive Design**: Works on mobile, tablet, and desktop.
- **Dark Mode Support**: Uses system preference (via Tailwind).

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Icons**: `lucide-react`, `@heroicons/react`, `@phosphor-icons/react`
- **Testing**: Playwright (E2E)
- **Linting**: ESLint + Prettier

## Setup

1.  **Clone the repository**:
    ```bash
    git clone <repo-url>
    cd 244-icon-browser-webapp
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    # Note: Use --legacy-peer-deps if encountering React version conflicts
    npm install --legacy-peer-deps
    ```

3.  **Run development server**:
    ```bash
    make dev
    # or
    npm run dev
    ```
    Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

4.  **Run tests**:
    ```bash
    make test
    # or
    npx playwright test
    ```

## Environment Variables

Copy `.env.example` to `.env` (optional for local dev):

```bash
cp .env.example .env
```

See `.env.example` for details.

## Project Structure

```
244-icon-browser-webapp/
├── src/
│   ├── app/                 # Next.js App Router pages
│   ├── components/          # React components
│   │   ├── ui/              # Reusable UI components (Button, Input, etc.)
│   │   ├── icon-card.tsx    # Individual icon display
│   │   └── icon-grid.tsx    # Grid layout and filtering logic
│   └── lib/                 # Utilities and Icon data aggregation
├── tests/
│   └── e2e/                 # Playwright E2E tests
├── public/                  # Static assets
└── ...config files
```

## License

MIT
