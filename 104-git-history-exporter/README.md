# Git History Exporter

A tool to export git log analysis with author stats, file churn metrics, and commit frequency analysis to CSV, JSON, or HTML reports.

## Overview

Git History Exporter helps you visualize and analyze the activity in a git repository. It parses the commit history to generate insights about:
- **Author Activity**: Commits, additions, deletions, and active periods.
- **File Churn**: Frequently modified files.
- **Commit Frequency**: Activity patterns by day and hour.

It supports exporting these insights to:
- **HTML**: A visual report with tables and simple charts.
- **JSON**: Full raw data for custom processing.
- **CSV**: Author statistics for spreadsheet analysis.

## Installation

### Prerequisites
- Python 3.10 or higher
- Git installed and available in the system path

### Setup
1. Clone the repository:
   ```bash
   git clone <repo_url>
   cd 104-git-history-exporter
   ```

2. Install dependencies:
   ```bash
   make install
   ```
   Or manually:
   ```bash
   pip install -r requirements.txt
   ```

## Usage

Run the tool using the CLI:

```bash
python -m src.git_history_exporter --repo /path/to/repo --output report.html
```

(Note: Ensure `src` is in your `PYTHONPATH` or install the package in editable mode. The `Makefile` sets up the environment usually.)

### Command Options

```
Usage: python -m git_history_exporter [OPTIONS]

  Analyze git history and generate a report.

Options:
  --repo TEXT               Path to git repository (default: current directory).
  --output PATH             Output file path.  [required]
  --format [csv|json|html]  Output format. If not specified, inferred from extension.
  --since TEXT              Start date (YYYY-MM-DD).
  --until TEXT              End date (YYYY-MM-DD).
  --author TEXT             Filter by author name.
  --branch TEXT             Branch or revision to analyze (default: HEAD).
  --help                    Show this message and exit.
```

## Examples

**Generate an HTML report for the current repository:**
```bash
python -m git_history_exporter --output report.html
```

**Analyze a specific repository and export to JSON:**
```bash
python -m git_history_exporter --repo ../my-project --output stats.json
```

**Filter by date and author:**
```bash
python -m git_history_exporter --since 2023-01-01 --until 2023-12-31 --author "John Doe" --output john_stats.csv
```

## Configuration

Configuration is primarily done via command-line arguments.
For development, `pyproject.toml` contains build and tool configurations.

## Architecture

The project is structured into three main components:
1. **Core (`src/git_history_exporter/core.py`)**: Handles Git repository interaction using `GitPython`.
2. **Analyzer (`src/git_history_exporter/analyzer.py`)**: Processes raw commits into structured statistics (`RepoStats`).
3. **Exporter (`src/git_history_exporter/exporter.py`)**: Formats and writes the statistics to files (JSON, CSV, HTML).

See [ARCHITECTURE.md](ARCHITECTURE.md) for details.
