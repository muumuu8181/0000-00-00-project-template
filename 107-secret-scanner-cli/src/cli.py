"""
Command Line Interface for Secret Scanner.
"""

import sys
from pathlib import Path

import click
from rich.console import Console
from rich.table import Table

from .scanner import Finding, SecretScanner

console = Console()


@click.command()
@click.argument(
    "path", default=".", type=click.Path(exists=True, file_okay=True, dir_okay=True)
)
@click.option(
    "--recursive/--no-recursive",
    "-r/-R",
    default=True,
    help="Scan directories recursively.",
)
@click.option(
    "--entropy-threshold",
    "-e",
    default=3.8,
    type=float,
    help="Entropy threshold for generic secrets.",
)
def scan(path: str, recursive: bool, entropy_threshold: float) -> None:
    """
    Scan a directory or file for secrets.
    """
    path_obj = Path(path)
    scanner = SecretScanner(entropy_threshold=entropy_threshold)

    console.print(
        f"[bold blue]Scanning {path_obj} (recursive={recursive})...[/bold blue]"
    )

    findings: list[Finding] = []
    try:
        for finding in scanner.scan_path(path_obj, recursive=recursive):
            findings.append(finding)
    except Exception as e:
        console.print(f"[bold red]Error during scan:[/bold red] {e}")
        sys.exit(1)

    if not findings:
        console.print("[bold green]No secrets found.[/bold green]")
        sys.exit(0)

    table = Table(title=f"Secrets Found: {len(findings)}")
    table.add_column("File", style="cyan")
    table.add_column("Line", style="magenta")
    table.add_column("Type", style="red")
    table.add_column("Snippet", style="yellow")
    table.add_column("Entropy", style="blue")

    for f in findings:
        table.add_row(
            str(f.file_path),
            str(f.line_number),
            f.secret_type,
            f.snippet,
            f"{f.entropy:.2f}",
        )

    console.print(table)
    sys.exit(1)  # Exit with failure if secrets found


if __name__ == "__main__":
    scan()
