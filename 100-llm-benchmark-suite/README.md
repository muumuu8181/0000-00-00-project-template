# LLM Benchmark Suite

A Python-based benchmark suite for evaluating LLM models (OpenAI, Anthropic, Gemini) on custom tasks.

## Features

- **Multi-Provider Support**: OpenAI, Anthropic, Google Gemini.
- **Custom Tasks**: Define tasks with prompts and expected outputs.
- **Scoring Methods**: Exact match, Contains, Regex.
- **Reporting**: Console output with Rich tables, latency, and cost estimation.
- **Async Execution**: Concurrent task execution.

## Installation

1. Navigate to the directory:
   ```bash
   cd 100-llm-benchmark-suite
   ```

2. Install dependencies:
   ```bash
   pip install -e ".[dev]"
   ```

## Configuration

Copy `.env.example` to `.env` and add your API keys:

```bash
cp .env.example .env
```

## Usage

Run the benchmark with default sample tasks:

```bash
python -m src.main --models openai:gpt-4o-mini anthropic:claude-3-haiku
```

## Development

- **Test**: `make test`
- **Lint**: `make lint`
- **Format**: `make format`

## License

MIT
