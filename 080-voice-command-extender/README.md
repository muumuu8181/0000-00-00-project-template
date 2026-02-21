# 080-voice-command-extender

Extend Home Assistant voice assistant (Assist) capabilities with custom intents for complex queries.

## Overview

This project implements a hybrid intent recognition system:
1.  **Regex Engine**: Fast, deterministic matching for known patterns (e.g., "remind me when laundry finishes").
2.  **LLM Fallback**: Uses a Large Language Model (or a simulated fallback) to interpret complex or unstructured queries that fail regex matching.

## Features

-   **High Performance**: Prioritizes regex for common commands.
-   **Resilience**: Falls back to LLM for flexibility.
-   **Type Safety**: Built with Python strict typing and Pydantic models.
-   **Testing**: Comprehensive test suite with mocked external dependencies.

## Usage

### Prerequisites

-   Python 3.10+
-   `make` (optional, for development commands)

### Installation

```bash
make install
```

### Running the CLI

You can test the command processor interactively:

```bash
make dev
# or
python3 -m src.main "what used the most power today?"
```

### Testing

```bash
make test
```

### Configuration

Copy `.env.example` to `.env` if you wish to configure an actual LLM provider (currently supports structure for OpenAI, but defaults to a Mock implementation if no key is provided).

```bash
cp .env.example .env
```

## Project Structure

-   `src/`: Source code
    -   `nlp_engine.py`: Regex logic
    -   `llm_client.py`: Fallback logic
    -   `handler.py`: Orchestration
-   `tests/`: Unit tests

## License

MIT
