# Terminal-based HTTP Client TUI

A terminal-based HTTP client for testing APIs. Supports request history, environment variables, auth headers, JSON/form body editing, and response syntax highlighting.

## Tech Stack

*   **Python**: 3.10+
*   **Textual**: TUI Framework
*   **httpx**: HTTP Client
*   **Rich**: Syntax Highlighting

## Features

*   Request History
*   Environment Variables support
*   Authentication Headers
*   JSON/Form Body Editing
*   Response Syntax Highlighting

## Setup

1.  Create a virtual environment:
    ```bash
    python -m venv .venv
    source .venv/bin/activate  # On Windows: .venv\Scripts\activate
    ```

2.  Install dependencies:
    ```bash
    make install
    ```

3.  Configure environment variables:
    ```bash
    cp .env.example .env
    # Edit .env as needed
    ```

## Usage

Run the TUI:
```bash
make dev
```

## Testing

Run tests:
```bash
make test
```

## Linting

Run linters:
```bash
make lint
```
