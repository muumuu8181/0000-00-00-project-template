# OpenAPI Preview Webapp

A web-based tool to preview, validate, and compare OpenAPI specifications.

## Features

- **Spec Editor:** Paste or upload OpenAPI JSON/YAML files.
- **Interactive Documentation:** Render interactive API docs using Redoc.
- **Validation:** Basic schema validation for OpenAPI structure.
- **Diff & Breaking Changes:** Compare two versions of an OpenAPI spec and highlight structural changes (additions, removals, modifications).
- **Responsive UI:** Built with Tailwind CSS and Next.js.

## Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **OpenAPI Rendering:** Redoc (`redoc`)
- **Comparison:** Microdiff (`microdiff`)
- **Testing:** Playwright (E2E)

## Setup & Installation

1.  **Install Dependencies:**
    ```bash
    npm install
    ```

2.  **Run Development Server:**
    ```bash
    npm run dev
    ```
    Open [http://localhost:3000](http://localhost:3000) in your browser.

3.  **Run Tests:**
    ```bash
    # Install Playwright browsers first
    npx playwright install --with-deps

    # Run E2E tests
    npm run test
    ```

## Environment Variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Currently, no secret keys are required, but you can configure `NEXT_PUBLIC_API_URL` if needed.

## Usage

1.  **Edit Current:** Paste your current OpenAPI spec in the editor.
2.  **Edit Previous (Optional):** If you want to compare changes, switch to the "Edit Previous" tab and paste the old version of the spec.
3.  **Preview Docs:** Switch to the "Preview Docs" tab to see the rendered documentation for the *Current* spec.
4.  **Compare / Diff:** Switch to the "Compare / Diff" tab to see a detailed list of changes between the Previous and Current specs. Breaking changes (removals) are highlighted.

## Project Structure

- `src/app`: Next.js App Router pages.
- `src/components`: React components (UI and Feature-specific).
- `src/lib`: Utility functions (Parser, Diff logic).
- `tests/e2e`: Playwright E2E tests.

## License

MIT
