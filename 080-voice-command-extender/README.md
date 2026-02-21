# Voice Command Extender

Extends Home Assistant voice assistant (Assist) with custom intents for complex queries like 'what used the most power today?' or 'remind me when the laundry finishes', using Python, Regex, and an LLM fallback.

## Setup

1.  Clone the repository.
2.  Install dependencies:
    ```bash
    make install
    ```
3.  Set up environment variables:
    ```bash
    cp .env.example .env
    # Edit .env with your configuration (e.g., OPENAI_API_KEY)
    ```

## Usage

Run the main script to process a command:

```bash
python src/main.py "what used the most power today?"
```

## Testing

Run tests with coverage:

```bash
make test
```

## Linting and Formatting

Check code quality:

```bash
make lint
```

Format code:

```bash
make format
```
