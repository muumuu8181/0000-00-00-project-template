# LLM Benchmark Suite

Benchmark multiple LLM models on custom task suites. Define tasks, expected outputs, and scoring functions. Generate comparison reports with latency and cost metrics.

## Features

- **Multi-Provider Support**: OpenAI, Anthropic, Google Gemini.
- **Custom Tasks**: Define tasks via JSON file with prompts, expected outputs, and scoring methods.
- **Scoring Methods**:
  - Exact Match (case sensitive/insensitive)
  - Regex Match
  - Contains Check
  - XML Tag Extraction
- **Metrics**: Latency, Token Usage (Input/Output), Estimated Cost.
- **Reporting**: CLI tables (via Rich) and CSV export.

## Project Structure

```
100-llm-benchmark-suite/
├── src/                 # Source code
│   ├── models.py        # Data models (Pydantic)
│   ├── engine.py        # Benchmarking engine (Asyncio)
│   ├── scoring.py       # Scoring logic
│   ├── reporting.py     # Reporting logic (Pandas/Rich)
│   ├── providers/       # LLM Provider implementations
│   └── main.py          # CLI entry point
├── tests/               # Tests
├── .env.example         # Environment variables template
├── Makefile             # Development commands
└── pyproject.toml       # Project configuration
```

## Setup

1. **Install Dependencies**:
   ```bash
   pip install -e ".[dev]"
   ```

2. **Environment Variables**:
   Copy `.env.example` to `.env` and fill in your API keys.
   ```bash
   cp .env.example .env
   ```

## Usage

### Run Default Benchmark
Run the benchmark with default tasks against OpenAI GPT-3.5 Turbo:
```bash
python -m src.main
```

### Specify Models
Run against multiple models:
```bash
python -m src.main --models openai/gpt-4o anthropic/claude-3-sonnet google/gemini-1.5-pro
```
*Note: Format is `provider/model_name`.*

### Custom Tasks
Create a JSON file (e.g., `my_tasks.json`) with the following structure:
```json
[
  {
    "id": "t1",
    "prompt": "Translate 'Hello' to French.",
    "expected_output": "Bonjour",
    "scoring_method": "exact_match",
    "scoring_args": {"case_sensitive": false}
  }
]
```
Run with custom tasks:
```bash
python -m src.main --tasks my_tasks.json
```

### Export Results
Save results to a CSV file:
```bash
python -m src.main --output results.csv
```

## Development

- **Run Tests**:
  ```bash
  make test
  ```
- **Lint**:
  ```bash
  make lint
  ```
- **Format**:
  ```bash
  make format
  ```
