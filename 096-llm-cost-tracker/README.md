# LLM Cost Tracker

A local proxy server to track LLM API usage and enforce budget limits per project.

## Features

- **Real-time Tracking**: Logs token usage and estimated cost for every request.
- **Budget Enforcement**: Rejects requests if a project's budget is exceeded.
- **Proxy**: Acts as a drop-in replacement for OpenAI/Anthropic API endpoints.
- **SQLite Storage**: Simple, local, persistent storage for logs.

## Tech Stack

- Python 3.10+
- FastAPI
- SQLite (via SQLAlchemy/aiosqlite)
- Rich (for CLI output)

## Quick Start

1. **Install Dependencies**:
   ```bash
   make install
   ```

2. **Run Server**:
   ```bash
   make dev
   ```

3. **Use with Client**:
   Point your OpenAI/Anthropic client to the local proxy.
   ```python
   from openai import OpenAI

   client = OpenAI(
       base_url="http://localhost:8000/v1",
       api_key="sk-...",
       default_headers={"x-project-id": "my-project"}
   )
   ```

## Development

- Run tests: `make test`
- Lint code: `make lint`
