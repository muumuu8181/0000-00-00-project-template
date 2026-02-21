# Multi-Model Consensus Tool

Send the same query to multiple LLM APIs (OpenAI, Anthropic, Gemini) and compare responses. Shows consensus, disagreement, latency, and cost per response. Supports exporting results to CSV.

## Features

- **Multi-Provider Support**: Queries OpenAI, Anthropic, and Gemini concurrently.
- **Consensus Analysis**: Visualizes similarity between responses.
- **Metrics**: Tracks latency and estimated cost.
- **Rich UI**: Interactive terminal output using `rich`.
- **Export**: Save results to CSV for further analysis.

## Setup

1.  **Install Dependencies**:
    ```bash
    make install
    ```

2.  **Configure Environment**:
    Copy `.env.example` to `.env` and fill in your API keys.
    ```bash
    cp .env.example .env
    ```

3.  **Run**:
    ```bash
    make run
    # or
    python -m src.main --prompt "Why is the sky blue?"
    ```

## Development

- **Run Tests**: `make test`
- **Lint**: `make lint`
- **Format**: `make format`
