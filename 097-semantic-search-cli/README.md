# Semantic Search CLI

A command-line tool for semantic search over local files.

## Features
- **Index:** Scan and generate embeddings for local documents.
- **Search:** Query indexed documents using natural language.
- **Store:** Use ChromaDB for persistent vector storage.
- **UI:** Rich terminal output.

## Installation
```bash
pip install -e .[dev]
```

## Usage
### Index Documents
```bash
python3 -m src.cli index <path_to_directory>
```

### Search Documents
```bash
python3 -m src.cli search "query string"
```

### Reset Database
```bash
python3 -m src.cli reset
```
