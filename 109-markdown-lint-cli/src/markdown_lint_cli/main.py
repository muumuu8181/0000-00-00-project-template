from __future__ import annotations

from pathlib import Path
from typing import List, Optional

import typer
from rich.console import Console
from rich.table import Table

from .config import Config
from .linter import MarkdownLinter
from .rules.base import LintError

console = Console()

def main(
    paths: List[Path] = typer.Argument(
        ...,
        exists=True,
        help="Files or directories to lint.",
        readable=True,
    ),
    config_path: Optional[Path] = typer.Option(
        None,
        "--config",
        "-c",
        help="Path to configuration file.",
        exists=True,
        readable=True,
    ),
) -> None:
    """
    Lint Markdown files for style consistency and errors.
    """
    _run_lint(paths, config_path)


def _run_lint(paths: List[Path], config_path: Optional[Path]) -> None:
    # Load configuration
    cfg = Config.load(config_path)
    linter = MarkdownLinter(cfg)

    # Collect all markdown files
    files_to_lint: list[Path] = []
    for path in paths:
        if path.is_dir():
            # Use glob to find markdown files
            files_to_lint.extend(sorted(path.rglob("*.md")))
        elif path.suffix.lower() == ".md":
            files_to_lint.append(path)
        else:
             # If user passes a non-markdown file, lint it anyway or warn?
             # Standard behavior: if explicit, lint it.
             files_to_lint.append(path)

    if not files_to_lint:
        console.print("[yellow]No Markdown files found to lint.[/yellow]")
        raise typer.Exit(code=0)

    all_errors: list[LintError] = []

    # Lint files
    with console.status("[bold green]Linting files..."):
        for file in files_to_lint:
            errors = linter.lint_file(file)
            all_errors.extend(errors)

    # Report results
    if all_errors:
        table = Table(title="Linting Errors")
        table.add_column("File", style="cyan")
        table.add_column("Location", style="magenta")
        table.add_column("Rule ID", style="yellow")
        table.add_column("Message", style="white")

        for error in all_errors:
            location = f"{error.line}:{error.col}"
            table.add_row(
                str(error.file),
                location,
                error.rule_id,
                error.message,
            )

        console.print(table)
        console.print(f"\n[bold red]Found {len(all_errors)} errors.[/bold red]")
        raise typer.Exit(code=1)
    else:
        console.print(f"[bold green]No errors found in {len(files_to_lint)} files.[/bold green]")
        raise typer.Exit(code=0)

def run() -> None:
    typer.run(main)

if __name__ == "__main__":
    run()
