# Chain of Thought Debugger

An interactive tool to debug LLM reasoning chains step-by-step. Intercept chain calls, inspect intermediate outputs, highlight deviations, and replay with modified inputs.

## Features
- **Real-time Visualization**: Watch the chain unfold step-by-step via WebSocket.
- **Deep Inspection**: View inputs and outputs of each LLM call and Tool execution.
- **History**: Browse past sessions and analyze performance.
- **Replay**: Modify inputs and re-run chains to test variations.

## Stack
- **Backend**: Python 3.10+, FastAPI, LangChain
- **Database**: SQLite (Async)
- **Frontend**: Vanilla JS + HTML5 (served by FastAPI)
- **Communication**: WebSockets

## Installation

1.  Clone the repository.
2.  Install dependencies:
    ```bash
    make install
    ```
3.  Set up environment variables:
    ```bash
    cp .env.example .env
    # Add your OPENAI_API_KEY if needed
    ```

## Usage

Start the server:
```bash
make run
```
Open your browser at `http://localhost:8000`.

## Development

Run tests:
```bash
make test
```

Lint and format code:
```bash
make lint
make format
```
