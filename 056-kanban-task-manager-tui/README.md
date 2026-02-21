# Kanban Task Manager TUI

A terminal-based Kanban-style task manager built with Python, Textual, SQLite, and Rich.

## Features

- **Kanban Board**: Visualize tasks in Todo, Doing, and Done columns.
- **Drag-to-Move**: Move tasks between columns using keyboard shortcuts.
- **Priority Sorting**: Tasks are sorted by priority and due date.
- **Due Date Alerts**: Visual indicators for overdue or upcoming tasks.
- **Export**: Export tasks to JSON or Markdown.

## Requirements

- Python 3.10+

## Installation

```bash
git clone <repository-url>
cd 056-kanban-task-manager-tui
pip install -e .
```

## Usage

Start the application:

```bash
textual run src/tui/app.py
# OR
make dev
```

## Development

Install development dependencies:

```bash
make install
```

Run tests:

```bash
make test
```

Lint code:

```bash
make lint
```

Format code:

```bash
make format
```
