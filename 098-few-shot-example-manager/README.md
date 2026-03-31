# Few-Shot Example Manager

A CLI tool to curate, version, and retrieve few-shot examples for LLM prompts.

## Overview
This tool allows you to:
- Add examples with input/output pairs and tags.
- Automatically generate embeddings for examples using `sentence-transformers`.
- Search for the most relevant examples for a given prompt using semantic similarity.
- Score examples (manual or via future evaluation loops).
- Export examples in a format suitable for Anthropic's prompt structure.

## Setup

1. Create a virtual environment:
   ```bash
   python -m venv .venv
   source .venv/bin/activate
   ```

2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. Setup environment variables:
   ```bash
   cp .env.example .env
   # Edit .env to add your ANTHROPIC_API_KEY
   ```

## Usage

### Add an Example
```bash
python -m src.cli add "Translate 'Hello' to Spanish" "Hola" --tag translation --tag spanish
```

### Search for Examples
```bash
python -m src.cli search "Translate 'Good morning'" --k 3
```

### Generate (using Anthropic)
```bash
python -m src.cli generate "Translate 'I love coding'" --model claude-3-haiku-20240307
```

## Development

Run tests:
```bash
make test
```
