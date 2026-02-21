# Docker Manager TUI

A terminal user interface (TUI) for managing Docker containers, images, and volumes. Built with Python, Textual, and the Docker SDK.

## Features

- **Dashboard**: View container status, image, and ID.
- **Actions**: Start, stop, remove, view logs, inspect environment variables, and execute commands in containers.
- **Images**: List and delete Docker images.
- **Volumes**: List and prune Docker volumes.

## Requirements

- Python 3.10+
- Docker Engine

## Installation

```bash
# Clone the repository
git clone <repository-url>
cd 058-docker-manager-tui

# Install dependencies
make install
```

## Usage

```bash
# Run the TUI
make run
```

## Development

```bash
# Install dev dependencies
pip install -r requirements-dev.txt

# Run linting
make lint

# Run tests
make test
```

## License

MIT
