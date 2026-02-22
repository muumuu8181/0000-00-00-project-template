import json
from pathlib import Path
from typing import List, Optional

import typer
from rich.console import Console
from rich.table import Table

from src.validator import ValidationIssue, validate_env

app = typer.Typer(help="Validate .env files against a schema or example file.")
console = Console()


def print_issues(env_file: Path, issues: List[ValidationIssue]) -> None:
    if not issues:
        console.print(f"[bold green]✓ {env_file}: No issues found.[/bold green]")
        return

    table = Table(title=f"Issues in {env_file}", border_style="red")
    table.add_column("Key", style="cyan", no_wrap=True)
    table.add_column("Type", style="magenta")
    table.add_column("Message", style="white")

    for issue in issues:
        table.add_row(issue.key, issue.issue_type, issue.message)

    console.print(table)


@app.command()
def validate(
    env_files: List[Path] = typer.Argument(
        ..., help="Path(s) to .env file(s) to validate", exists=True
    ),
    schema: Optional[Path] = typer.Option(
        None, "--schema", "-s", help="Path to schema JSON definition", exists=True
    ),
    example: Optional[Path] = typer.Option(
        None, "--example", "-e", help="Path to .env.example file", exists=True
    ),
) -> None:
    """
    Validate one or more .env files against a schema (JSON)
    and/or an example (.env.example) file.
    """
    has_errors = False

    if not schema and not example:
        console.print(
            "[yellow]Warning: No schema or example file provided. "
            "Only basic parsing validation will be performed (if any).[/yellow]"
        )

    for env_file in env_files:
        console.print(f"Validating [bold]{env_file}[/bold]...")
        issues = validate_env(env_file, schema_path=schema, example_path=example)
        print_issues(env_file, issues)
        if issues:
            has_errors = True
        console.print()

    if has_errors:
        raise typer.Exit(code=1)


@app.command()
def init(
    output_dir: Path = typer.Option(
        Path("."),
        help="Directory to create sample files",
        file_okay=False,
        dir_okay=True,
    )
) -> None:
    """
    Generate sample env_schema.json and .env.example files
    in the specified directory.
    """
    schema_sample = {
        "PORT": {
            "type": "int",
            "required": True,
            "default": 8000,
            "description": "Port to run the application on"
        },
        "DEBUG": {
            "type": "bool",
            "required": False,
            "default": False
        },
        "ENV_TYPE": {
            "type": "string",
            "allowed_values": ["dev", "prod", "staging"]
        },
        "DATABASE_URL": {
            "type": "string",
            "regex": "^postgres://.*",
            "required": True
        }
    }

    example_sample = "PORT=8000\nDEBUG=True\nENV_TYPE=dev\nDATABASE_URL=postgres://user:pass@localhost:5432/db\n"

    output_dir.mkdir(parents=True, exist_ok=True)

    schema_path = output_dir / "env_schema.json"
    example_path = output_dir / ".env.example"

    if not schema_path.exists():
        with open(schema_path, "w") as f:
            json.dump(schema_sample, f, indent=2)
        console.print(f"[green]Created {schema_path}[/green]")
    else:
        console.print(f"[yellow]{schema_path} already exists, skipping.[/yellow]")

    if not example_path.exists():
        with open(example_path, "w") as f:
            f.write(example_sample)
        console.print(f"[green]Created {example_path}[/green]")
    else:
        console.print(f"[yellow]{example_path} already exists, skipping.[/yellow]")
