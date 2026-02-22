# Architecture

This document describes the high-level architecture of the Git History Exporter.

## Component Diagram

```mermaid
graph TD
    CLI[CLI (click, rich)] --> Analyzer[Analyzer]
    CLI --> Exporter[Exporter]
    CLI --> GitLoader[GitLoader]

    GitLoader --> GitPython[GitPython]
    GitLoader --> Repo[Git Repository]

    Analyzer --> RepoStats[RepoStats]
    Analyzer --> GitLoader

    Exporter --> RepoStats
    Exporter --> Jinja2[Jinja2]
    Exporter --> JSON[JSON]
    Exporter --> CSV[CSV]

    Jinja2 --> HTMLReport[HTML Report]
```

## Core Components

### 1. Core (`src/git_history_exporter/core.py`)
- **Responsibility**: Loads the git repository and iterates through commits.
- **Dependencies**: `GitPython`.
- **Key Classes**: `GitLoader`.
- **Logic**:
  - Uses `GitPython` to access the repository.
  - Implements commit filtering (date range, author, branch) during iteration.
  - Yields `git.Commit` objects lazily to handle large repositories efficiently.

### 2. Analyzer (`src/git_history_exporter/analyzer.py`)
- **Responsibility**: Processes commits and calculates statistics.
- **Dependencies**: `collections.Counter`, `dataclasses`.
- **Key Classes**: `Analyzer`, `RepoStats`, `AuthorStats`.
- **Logic**:
  - Maintains author mapping and aggregated counters.
  - Updates author stats (commits, additions, deletions, first/last commit).
  - Tracks file churn (number of commits touching a file).
  - Tracks commit frequency (commits per day, per hour).
  - Uses `RepoStats.to_dict()` to handle serialization of complex objects like `Counter`.

### 3. Exporter (`src/git_history_exporter/exporter.py`)
- **Responsibility**: Exports the `RepoStats` object to various formats.
- **Dependencies**: `json`, `csv`, `jinja2`.
- **Key Classes**: `Exporter`.
- **Logic**:
  - **JSON**: Dumps the `RepoStats` dictionary with ISO formatted dates.
  - **CSV**: Exports author statistics in a tabular format.
  - **HTML**: Renders a Jinja2 template (`templates/report.html`) with the statistics object.

### 4. CLI (`src/git_history_exporter/cli.py`)
- **Responsibility**: Command-line interface and user interaction.
- **Dependencies**: `click`, `rich`.
- **Logic**:
  - Parses arguments.
  - Instantiates `GitLoader`, `Analyzer`, and `Exporter`.
  - Displays progress using `rich.progress`.
  - Handles errors and exit codes.

## Design Decisions

- **Lazy Loading**: `GitLoader` yields commits one by one to avoid loading the entire history into memory. The `Analyzer` consumes this iterator.
- **Dataclasses**: `RepoStats` and `AuthorStats` use Python dataclasses for structured data handling.
- **Counter Serialization**: Since `collections.Counter` behaves like a dictionary but can confuse some serializers (like `dataclasses.asdict` in certain contexts), a custom `to_dict` method ensures clean JSON export.
- **Strict Typing**: The codebase uses type hints and enforces strict mode with `mypy` to ensure correctness.
- **Package Structure**: The code is organized as a package `git_history_exporter` under `src/` to follow modern Python packaging standards and avoid import issues.
