# LLM Response Evaluator

A Python-based tool to evaluate LLM response quality using configurable rubrics (faithfulness, coherence, relevance, helpfulness) and the Anthropic API.

## Features

- **CLI Interface**: Interactive evaluation using Rich.
- **FastAPI Backend**: REST API for integration.
- **Batch Evaluation**: Compare models on test sets.
- **Configurable Rubrics**: Customize evaluation criteria.
- **SQLite Storage**: Persist evaluation results.

## Requirements

- Python 3.10+
- Anthropic API Key

## Setup

1. Clone the repository.
2. Install dependencies:
   ```bash
   make install
   ```
3. Set up environment variables:
   ```bash
   cp .env.example .env
   # Edit .env with your Anthropic API Key
   ```

## Usage

### CLI

```bash
# Evaluate a single response
python -m src.cli evaluate "What is Python?" "Python is a programming language."

# Run API Server
make dev
```

## Testing

```bash
make test
```
