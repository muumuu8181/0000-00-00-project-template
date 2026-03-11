# SSH Session Manager TUI

A terminal-based SSH session manager built with Textual and Paramiko.

## Features
- Manage SSH host profiles (encrypted).
- Launch SSH sessions directly from the TUI.
- Support for jump hosts.
- Auto-fill keys.
- Connection history logging.

## Tech Stack
- Python
- Textual
- Paramiko
- Cryptography
- Rich

## Setup

1.  Clone the repository.
2.  Install dependencies:
    ```bash
    pip install -r requirements.txt
    ```
3.  Run the application:
    ```bash
    make dev
    ```

## Development

- Run tests: `make test`
- Lint code: `make lint`
