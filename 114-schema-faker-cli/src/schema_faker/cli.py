import json
import sys
from typing import Optional

import click
from rich.console import Console
from rich.traceback import install

from schema_faker.formatters import format_csv, format_json, format_sql
from schema_faker.generator import SchemaFaker

install()
console = Console()


@click.group()
def cli() -> None:
    """
    Schema Faker CLI: Generate realistic fake data from JSON Schema definitions.
    """
    pass


@click.command()
@click.option(
    "--schema",
    "-s",
    required=True,
    type=click.Path(exists=True, dir_okay=False),
    help="Path to JSON Schema file.",
)
@click.option(
    "--count",
    "-c",
    default=1,
    type=int,
    help="Number of items to generate.",
)
@click.option(
    "--format",
    "-f",
    type=click.Choice(["json", "csv", "sql"]),
    default="json",
    help="Output format (default: json).",
)
@click.option(
    "--output",
    "-o",
    type=click.Path(dir_okay=False, writable=True),
    help="Output file path (default: stdout).",
)
def generate(schema: str, count: int, format: str, output: Optional[str]) -> None:
    """
    Generate fake data based on the provided schema.
    """
    try:
        with open(schema, "r") as f:
            schema_data = json.load(f)
    except json.JSONDecodeError as e:
        console.print(f"[bold red]Error parsing schema file:[/bold red] {e}")
        sys.exit(1)
    except Exception as e:
        console.print(f"[bold red]Error reading schema file:[/bold red] {e}")
        sys.exit(1)

    faker = SchemaFaker()
    data = []

    with console.status(f"[bold green]Generating {count} items..."):
        for _ in range(count):
            try:
                data.append(faker.generate(schema_data))
            except Exception as e:
                console.print(f"[bold red]Error generating data:[/bold red] {e}")
                sys.exit(1)

    formatted_output = ""
    if format == "json":
        # If user requested 1 item, return the item directly for JSON?
        # Or always return a list for consistency with other formats/counts?
        # If I request 1 user, I expect User object, not [User].
        # If I request 5 users, I expect [User, User, ...].
        if count == 1:
            formatted_output = format_json(data[0])
        else:
            formatted_output = format_json(data)
    elif format == "csv":
        formatted_output = format_csv(data)
    elif format == "sql":
        formatted_output = format_sql(data)

    if output:
        try:
            with open(output, "w") as f:
                f.write(formatted_output)
            console.print(
                f"[bold green]Successfully generated {count} items "
                f"to {output}[/bold green]"
            )
        except Exception as e:
            console.print(f"[bold red]Error writing output file:[/bold red] {e}")
            sys.exit(1)
    else:
        print(formatted_output)


cli.add_command(generate)

if __name__ == "__main__":
    cli()
