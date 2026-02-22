import click
import os
import fnmatch
from pathlib import Path
from typing import List
from dotenv import load_dotenv
from src.analyzers.python import PythonAnalyzer
from src.analyzers.polyglot import TreeSitterAnalyzer
from src.reporter import print_metrics
from src.models import FileMetrics

@click.command()
@click.argument('path', type=click.Path(exists=True, file_okay=True, dir_okay=True))
@click.option('--exclude', '-e', multiple=True, help="Patterns to exclude (e.g. 'venv', 'node_modules')")
def main(path: str, exclude: tuple[str, ...]) -> None:
    """Calculate code metrics for the given path."""
    load_dotenv()
    try:
        # Initialize analyzers
        python_analyzer = PythonAnalyzer()
        polyglot_analyzer = TreeSitterAnalyzer()
    except Exception as e:
        click.echo(f"Error initializing analyzers: {e}", err=True)
        return

    analyzers = {
        ".py": python_analyzer,
        ".js": polyglot_analyzer,
        ".jsx": polyglot_analyzer,
        ".ts": polyglot_analyzer,
        ".tsx": polyglot_analyzer,
        ".go": polyglot_analyzer,
        ".mjs": polyglot_analyzer,
        ".cjs": polyglot_analyzer,
    }

    root = Path(path)
    metrics_list: List[FileMetrics] = []

    default_excludes = {".git", "__pycache__", "node_modules", "venv", "env", ".venv", ".env", "dist", "build", ".pytest_cache", ".mypy_cache", ".ruff_cache"}

    # Load ignores from environment
    env_ignores = os.getenv("IGNORE_DIRS")
    if env_ignores:
        default_excludes.update(x.strip() for x in env_ignores.split(",") if x.strip())

    exclude_set = default_excludes.union(set(exclude))

    files_to_analyze = []

    if root.is_file():
        if root.suffix.lower() in analyzers:
            files_to_analyze.append(root)
    else:
        for dirpath, dirnames, filenames in os.walk(root):
            # Prune ignored directories
            # Modify dirnames in-place to skip traversal
            for d in list(dirnames):
                # Check basename match
                if any(fnmatch.fnmatch(d, p) for p in exclude_set):
                    dirnames.remove(d)
                    continue

                # Check relative path match
                rel_dir = (Path(dirpath) / d).relative_to(root)
                if any(fnmatch.fnmatch(str(rel_dir), p) for p in exclude_set):
                    dirnames.remove(d)
                    continue

                # Also skip hidden directories by default if they are not explicitly in exclude set?
                # Only if not matched by exclude set (already handled above)
                # But wait, if .git is in exclude set (it is default), it is removed above.
                # If .github is NOT in exclude set, but startswith ., do we keep it?
                # Current logic: keep it.
                pass

            for f in filenames:
                # Check file exclusion
                if any(fnmatch.fnmatch(f, p) for p in exclude_set):
                    continue

                file_path = Path(dirpath) / f

                # Check relative path match for file
                rel_file = file_path.relative_to(root)
                if any(fnmatch.fnmatch(str(rel_file), p) for p in exclude_set):
                    continue

                if file_path.suffix.lower() in analyzers:
                    files_to_analyze.append(file_path)

    if not files_to_analyze:
        click.echo("No supported files found.")
        return

    # Use progress bar
    with click.progressbar(files_to_analyze, label="Analyzing files") as bar:
        for file_path in bar:
            ext = file_path.suffix.lower()
            analyzer = analyzers.get(ext)
            if analyzer:
                try:
                    m = analyzer.analyze(file_path)
                    # Try to make path relative to CWD for cleaner output
                    try:
                        m.filename = str(file_path.relative_to(Path.cwd()))
                    except ValueError:
                        m.filename = str(file_path)
                    metrics_list.append(m)
                except Exception as e:
                    metrics_list.append(FileMetrics(
                        filename=str(file_path),
                        language="Unknown",
                        error=str(e)
                    ))

    print_metrics(metrics_list)

if __name__ == "__main__":
    main()
