# Multi-Model Consensus CLI

A CLI tool to query multiple LLMs (OpenAI, Anthropic, Gemini) and find consensus among their responses.

## Features
- Send the same query to multiple LLM APIs.
- Compare responses and identify consensus groups.
- Display latency and cost per response.
- Export results to CSV.

## Stack
- Python 3.12+
- asyncio
- OpenAI SDK, Anthropic SDK, Gemini SDK
- Rich (TUI)
- Click (CLI)

## Setup
1. Copy `.env.example` to `.env` and fill in your API keys.
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

## Usage
```bash
python -m src.cli "What is the capital of France?"
```

## Testing
```bash
pytest
```
