# JSON Formatter Webapp

A powerful, client-side web application for formatting, validating, and diffing JSON data. Built with Next.js, Monaco Editor, and Tailwind CSS.

## Features

- **JSON Formatter:**
  Format messy JSON with custom indentation (2, 4, or 8 spaces). Minify JSON for compact storage.

- **JSON Validator:**
  Validate JSON against a JSON Schema. Provides detailed error messages pointing to the exact location of the issue.

- **JSON Diff:**
  Compare two JSON objects side-by-side to identify differences quickly.

## Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript
- **Editor:** Monaco Editor (`@monaco-editor/react`)
- **Styling:** Tailwind CSS
- **Validation:** Ajv (JSON Schema Validator)
- **Testing:** Playwright (E2E)

## Setup & Installation

1.  **Install Dependencies:**
    ```bash
    make install
    ```

2.  **Run Development Server:**
    ```bash
    make dev
    ```
    Open [http://localhost:3000](http://localhost:3000) in your browser.

3.  **Run Tests:**
    ```bash
    make test
    ```

## Usage

### Formatting
1.  Paste your JSON into the editor.
2.  Click **Format** to beautify it.
3.  Use the dropdown to change indentation size.
4.  Click **Minify** to compress the JSON.

### Validation
1.  Switch to the **Validate** tab.
2.  Paste the JSON to validate in the left pane.
3.  (Optional) Paste a JSON Schema in the right pane.
4.  Click **Validate**. Success or error details will be displayed above.

### Diffing
1.  Switch to the **Diff** tab.
2.  Paste the original JSON in the top-left pane.
3.  Paste the modified JSON in the top-right pane.
4.  View the visual difference in the bottom pane.

## License

MIT
