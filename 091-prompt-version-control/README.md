# Prompt Version Control (PVC)

Git-like version control system for LLM prompts.

## Features

- **Track Changes:** Save versions of your prompts with messages.
- **Branching:** Create branches for A/B testing different prompt strategies.
- **Tagging:** Tag specific versions for production release.
- **Diff:** Visualize changes between prompt versions.
- **Run:** Execute prompts directly against OpenAI or Anthropic models.

## Installation

```bash
cd 091-prompt-version-control
make install
```

## Usage

Initialize a repository:
```bash
python -m src.cli init
```

Commit a prompt:
```bash
python -m src.cli commit -m "Initial prompt" "You are a helpful assistant."
```

View log:
```bash
python -m src.cli log
```

Create a branch:
```bash
python -m src.cli branch feature-a
```

Checkout a branch:
```bash
python -m src.cli checkout feature-a
```

Create a tag:
```bash
python -m src.cli tag v1.0
```

Run a prompt:
```bash
python -m src.cli run --model gpt-4o
```

## Development

Run tests:
```bash
make test
```

Linting:
```bash
make lint
```
