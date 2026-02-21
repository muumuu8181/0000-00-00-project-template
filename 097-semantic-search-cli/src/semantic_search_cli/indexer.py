import os
from pathlib import Path
from typing import Generator, Optional

# Extensions to skip (binary, etc.)
SKIP_EXTENSIONS = {
    ".pyc",
    ".pyo",
    ".pyd",
    ".so",
    ".dll",
    ".exe",
    ".bin",
    ".iso",
    ".img",
    ".tar",
    ".gz",
    ".zip",
    ".7z",
    ".rar",
    ".pdf",
    ".docx",
    ".xlsx",
    ".pptx",
    ".jpg",
    ".jpeg",
    ".png",
    ".gif",
    ".bmp",
    ".ico",
    ".svg",
    ".mp3",
    ".mp4",
    ".wav",
    ".avi",
    ".mov",
    ".mkv",
    ".webm",
    ".db",
    ".sqlite",
    ".sqlite3",
}

# Directories to skip
SKIP_DIRS = {
    ".git",
    ".venv",
    "__pycache__",
    ".pytest_cache",
    ".mypy_cache",
    ".ruff_cache",
    "node_modules",
    "dist",
    "build",
    ".idea",
    ".vscode",
}


def is_text_file(filepath: Path) -> bool:
    """Check if a file is likely text based on extension and content."""
    if filepath.suffix.lower() in SKIP_EXTENSIONS:
        return False
    return True


def read_file_content(filepath: Path) -> Optional[str]:
    """Read the content of a file as a string. Return None if reading fails."""
    try:
        # Try reading as UTF-8
        return filepath.read_text(encoding="utf-8")
    except UnicodeDecodeError:
        try:
            # Fallback to latin-1
            return filepath.read_text(encoding="latin-1")
        except Exception:
            return None
    except Exception:
        return None


def walk_directory(root_path: Path) -> Generator[Path, None, None]:
    """Recursively yield file paths from a directory."""
    if not root_path.exists():
        raise FileNotFoundError(f"Directory not found: {root_path}")

    for root, dirs, files in os.walk(root_path):
        # Modify dirs in-place to skip ignored directories
        dirs[:] = [d for d in dirs if d not in SKIP_DIRS and not d.startswith(".")]

        for file in files:
            if file.startswith("."):
                continue

            filepath = Path(root) / file
            if is_text_file(filepath):
                yield filepath
