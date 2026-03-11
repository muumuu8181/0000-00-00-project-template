from pathlib import Path

import click
import pandas as pd
from rich.console import Console
from rich.traceback import install

from src.anonymizer import Anonymizer
from src.config import AnonymizerConfig

install()
console = Console()


@click.command()
@click.argument("input_file", type=click.Path(exists=True, path_type=Path))
@click.argument("output_file", type=click.Path(path_type=Path))
@click.option(
    "--config",
    "-c",
    required=True,
    type=click.Path(exists=True, path_type=Path),
    help="Path to YAML configuration file.",
)
@click.option(
    "--format",
    "-f",
    type=click.Choice(["csv", "json"]),
    help="Input/Output format (default: inferred from extension).",
)
def cli(input_file: Path, output_file: Path, config: Path, format: str) -> None:
    """
    Anonymize PII in CSV/JSON datasets.
    """
    try:
        # Load Config
        try:
            cfg = AnonymizerConfig.load(config)
        except Exception as e:
            console.print(f"[bold red]Error loading config:[/bold red] {e}")
            raise click.Abort()

        # Determine Format
        if not format:
            suffix = input_file.suffix.lower()
            if suffix == ".csv":
                format = "csv"
            elif suffix == ".json":
                format = "json"
            else:
                console.print(
                    f"[bold red]Unknown file extension:[/bold red] {suffix}. "
                    "Please specify --format."
                )
                raise click.Abort()

        # Load Data
        console.print(f"Loading data from [bold]{input_file}[/bold]...")
        try:
            if format == "csv":
                df = pd.read_csv(input_file)
            else:
                df = pd.read_json(input_file)
        except Exception as e:
            console.print(f"[bold red]Error loading data:[/bold red] {e}")
            raise click.Abort()

        # Anonymize
        console.print("Anonymizing data...")
        anonymizer = Anonymizer(cfg)
        df_out = anonymizer.anonymize(df)

        # Save Data
        console.print(f"Saving data to [bold]{output_file}[/bold]...")
        try:
            if format == "csv":
                df_out.to_csv(output_file, index=False)
            else:
                df_out.to_json(output_file, orient="records", indent=2)
        except Exception as e:
            console.print(f"[bold red]Error saving data:[/bold red] {e}")
            raise click.Abort()

        console.print("[bold green]Anonymization complete![/bold green]")

    except click.Abort:
        raise
    except Exception as e:
        console.print(f"[bold red]Unexpected error:[/bold red] {e}")
        raise click.Abort()


if __name__ == "__main__":
    cli()
