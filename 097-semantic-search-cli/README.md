# Semantic Search CLI

A command-line interface for indexing and semantically searching local documents using `sentence-transformers` and `ChromaDB`.

## Features

- **Index Documents**: Recursively scan a directory and index supported file types (e.g., `.md`, `.txt`, `.py`).
- **Semantic Search**: Query your indexed documents using natural language.
- **Local Execution**: All embeddings and storage are handled locally.

## Requirements

- Python 3.10+
- Dependencies listed in `requirements.txt`

## Installation

1. Clone the repository.
2. Navigate to `097-semantic-search-cli`.
3. Install dependencies:

```bash
make install
```

4. Set up environment variables:

```bash
cp .env.example .env
```

## Usage

### Indexing

To index a directory:

```bash
make run -- index <path-to-directory>
```

Example:

```bash
make run -- index ./src
```

### Searching

To search for a query:

```bash
make run -- search "How does the indexing work?"
```

## Development

- **Linting**: `make lint`
- **Testing**: `make test`
- **Formatting**: `make format`
