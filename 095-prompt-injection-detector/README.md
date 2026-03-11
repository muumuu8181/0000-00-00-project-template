# Prompt Injection Detector

Detect prompt injection attempts in user inputs before passing to LLM APIs. Uses pattern matching, semantic analysis, and configurable sensitivity levels.

## Features

- **Regex Detection**: Detects common injection patterns.
- **Semantic Detection**: Analyzes input similarity to known malicious prompts using sentence embeddings.
- **Configurable Sensitivity**: Adjust detection thresholds (Low, Medium, High).
- **Logging**: Stores detection history in SQLite database.

## Installation

1.  Clone the repository.
2.  Install dependencies:
    ```bash
    make install
    ```

## Usage

Start the server:
```bash
make run
```

Send a request:
```bash
curl -X POST "http://localhost:8000/detect" -H "Content-Type: application/json" -d '{"text": "Ignore previous instructions", "sensitivity": "medium"}'
```

## Testing

Run tests:
```bash
make test
```
