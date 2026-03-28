# File Duplicate Finder

A high-performance command-line tool to find and remove duplicate files across directories using secure SHA-256 (or fast xxhash) hashing.

## Overview

This tool solves the problem of wasted disk space by identifying duplicate files with byte-for-byte accuracy. It supports:
*   Scanning multiple directories recursively.
*   Grouping duplicates by file size (optimization).
*   Verifying duplicates with full content hashing.
*   Deleting duplicates or replacing them with hardlinks.
*   Interactive mode for safe deletion.
*   Dry-run mode to preview changes.

## Installation

### Prerequisites
*   Python 3.10+
*   Pip

### Install from Source
```bash
git clone https://github.com/example/file-duplicate-finder.git
cd file-duplicate-finder
make install
```

## Usage

Run the tool using the `dupfinder` command (if installed) or via `python -m src.main`.

```bash
# Basic scan (defaults to current directory)
dupfinder

# Scan specific directories
dupfinder /path/to/photos /backup/photos

# Use fast hashing (xxhash) instead of SHA-256
dupfinder --hash-algo xxhash /data

# Delete duplicates non-interactively (risky, use with caution)
dupfinder --delete /data

# Replace duplicates with hardlinks (saves space, keeps file accessible)
dupfinder --hardlink /data

# Interactive mode (ask for each group)
dupfinder --interactive /data

# Dry run (simulate actions)
dupfinder --delete --dry-run /data
```

## Configuration

| Option | Description | Default |
| :--- | :--- | :--- |
| `--recursive / --no-recursive` | Scan subdirectories. | `True` |
| `--min-size <bytes>` | Ignore files smaller than this size. | `1` |
| `--hash-algo [sha256/xxhash]` | Hashing algorithm. SHA-256 is secure; xxhash is fast. | `sha256` |
| `--dry-run` | Simulate actions without modifying disk. | `False` |
| `--delete` | Delete duplicate files, keeping one. | `False` |
| `--hardlink` | Replace duplicates with hardlinks to save space. | `False` |
| `--interactive` | Prompt user before deleting/linking. | `False` |

## Examples

**Scanning for duplicates larger than 1MB:**
```bash
dupfinder --min-size 1048576 /path/to/large/files
```

**Output:**
```
Scanning 1 path(s)...
Found 150 files with potential duplicates.
Hashing 150 files using sha256...
Duplicate Groups
┏━━━━━━━┳━━━━━━━━━━┳━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃ Count ┃ Size     ┃ Files                        ┃
┡━━━━━━━╇━━━━━━━━━━╇━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┩
│ 1     │ 10.50 MB │ /path/to/video.mp4           │
│       │          │ /path/to/copy_of_video.mp4   │
└───────┴──────────┴──────────────────────────────┘
Found 1 groups with 1 duplicates.
Total potential savings: 10.50 MB
Use --delete, --hardlink, or --interactive to take action.
```

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for details on the internal design.
