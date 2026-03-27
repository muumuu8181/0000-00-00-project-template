# Context Window Optimizer

A CLI tool to analyze and optimize prompts to fit within token limits. It can intelligently summarize or truncate context while preserving essential information.

## Features

- **Token Counting**: Accurately counts tokens using `tiktoken`.
- **Optimization**:
    - **Truncation**: Cuts text to fit the limit.
    - **Summarization**: Uses Anthropic's Claude to summarize text to a target token count (requires API key).
- **CLI**: Easy-to-use command line interface with rich output.

## Installation

```bash
# Clone the repository
git clone <repository-url>
cd 093-context-window-optimizer

# Install dependencies
pip install -r requirements.txt
```

## Usage

### Count Tokens

```bash
python -m src.cli count --text "Your text here"
# or from file
python -m src.cli count --file input.txt
```

### Optimize Text

```bash
# Truncate
python -m src.cli optimize --text "Long text..." --limit 100 --strategy truncate

# Summarize (requires ANTHROPIC_API_KEY)
python -m src.cli optimize --file input.txt --limit 500 --strategy summarize
```

## Configuration

Copy `.env.example` to `.env` and set your API key if using summarization.

```bash
cp .env.example .env
```

## Development

```bash
# Install dev dependencies
pip install -r requirements.txt

# Run tests
make test

# Linting
make lint
```

## License

MIT
