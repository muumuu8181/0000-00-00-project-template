# Context Window Optimizer

Analyze and optimize prompts to fit within token limits. This tool helps you manage token usage by providing analysis and optimization strategies like truncation and summarization (powered by Anthropic's Claude).

## Features

- **Analyze**: Count tokens for a given text or file.
- **Optimize**:
    - **Truncate**: Cut text to a specified token limit while preserving valid token boundaries.
    - **Summarize**: Use an LLM (Anthropic Claude) to intelligently summarize text to fit within a limit.

## Installation

```bash
make install
```

## Usage

### Analyze
```bash
python -m src.main analyze "Your long text here"
# or
python -m src.main analyze --file path/to/file.txt
```

### Optimize (Truncate)
```bash
python -m src.main optimize --strategy truncate --limit 100 "Your long text here"
```

### Optimize (Summarize)
Requires `ANTHROPIC_API_KEY` in `.env`.

```bash
python -m src.main optimize --strategy summarize --limit 100 "Your long text here"
```

## Development

- Run tests: `make test`
- Lint code: `make lint`
- Type check: `make typecheck`
