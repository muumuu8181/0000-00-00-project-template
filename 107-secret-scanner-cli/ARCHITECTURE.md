# Architecture

## Overview

The Secret Scanner CLI is designed to analyze codebases for sensitive information. It employs a two-stage detection process: regex matching for known patterns and Shannon entropy analysis for generic high-entropy strings.

## Components

The architecture consists of the following modules:

```ascii
+-------------------+
|      CLI          | (src/cli.py)
| (Click + Rich)    | - User input parsing
+--------+----------+ - Result formatting
         |
         v
+-------------------+
|    Scanner        | (src/scanner.py)
| (File Traversal)  | - Git awareness (GitPython)
+--------+----------+ - File filtering (.gitignore)
         |
         v
+-------------------+      +------------------+
|    Detection      |----->|   Patterns       | (src/patterns.py)
|    Engine         |      | (Regex Library)  |
+--------+----------+      +------------------+
         |
         v
+-------------------+
|    Entropy        | (src/entropy.py)
|   Analysis        | - Shannon Entropy Calculation
+-------------------+
```

## Processing Flow

1.  **Initialization**: The CLI initializes the `SecretScanner` with configuration (path, entropy threshold).
2.  **File Discovery**:
    *   If the target is a Git repository, `git ls-files` is used to list tracked files, respecting `.gitignore`.
    *   If not, `os.walk` or `pathlib.Path.iterdir` is used for standard file system traversal.
    *   Binary files are skipped via `UnicodeDecodeError` handling.
3.  **Scanning**:
    *   Each file is read line-by-line.
    *   Lines are matched against compiled regex patterns from `src/patterns.py`.
4.  **Verification**:
    *   Matches for known patterns (e.g., AWS Key) are recorded immediately.
    *   Matches for generic patterns (e.g., `api_key = "..."`) undergo entropy analysis.
    *   If entropy exceeds the threshold, the finding is recorded.
5.  **Reporting**: The CLI aggregates findings and displays them in a `Rich` table.

## Design Decisions

### Git Integration
We use `GitPython` to leverage Git's native file tracking capabilities. This ensures that ignored files (like `.env` or `venv/`) are not scanned by default if they are properly gitignored, reducing noise and scan time.

### Regex + Entropy Hybrid
Relying solely on entropy produces many false positives (e.g., compressed data, hashes). Relying solely on regex misses random keys. We combine them:
- Specific regexes for structured keys (AWS, Slack).
- Generic regexes for key assignments (`key = "..."`) validated by entropy.

### Modularity
The core logic (`src/scanner.py`, `src/entropy.py`) is decoupled from the CLI (`src/cli.py`), allowing potential future integration into other tools or CI pipelines directly as a library.
