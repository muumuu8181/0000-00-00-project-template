import sys
from pathlib import Path
from typing import List, Optional

import duckdb
import typer
from rich.console import Console

from csv_diff_reporter.core import CsvLoader, DiffEngine
from csv_diff_reporter.report import generate_report

app = typer.Typer(help="CSV Diff Reporter - Compare two CSV files.")


@app.command()
def diff(
    file1: Path = typer.Argument(  # noqa: B008
        ...,
        help="Path to the first CSV file (base).",
        exists=True,
        file_okay=True,
        dir_okay=False,
        readable=True
    ),
    file2: Path = typer.Argument(  # noqa: B008
        ...,
        help="Path to the second CSV file (comparison).",
        exists=True,
        file_okay=True,
        dir_okay=False,
        readable=True
    ),
    key: str = typer.Option(
        ...,
        "--key", "-k",
        help="Primary key column name used to match rows."
    ),
    columns: Optional[List[str]] = typer.Option(  # noqa: B008
        None,
        "--columns", "-c",
        help="Specific columns to compare. Defaults to all common columns."
    ),
    fuzzy_threshold: float = typer.Option(  # noqa: B008
        0.0,
        "--fuzzy", "-f",
        help="Threshold for fuzzy matching (0.0 to 1.0). Default 0.0 (disabled)."
    ),
    format: str = typer.Option(  # noqa: B008
        "rich",
        "--format",
        help="Output format: rich, json, markdown, html."
    ),
    output: Optional[Path] = typer.Option(  # noqa: B008
        None,
        "--output", "-o",
        help="File path to write the output to. Prints to stdout if not specified."
    )
) -> None:
    """
    Compare two CSV files and report added, removed, and changed rows.
    """
    # Initialize consoles here to capture current sys.stdout/stderr
    err_console = Console(stderr=True)
    out_console = Console(file=sys.stdout)

    try:
        # 1. Connect to DuckDB (in-memory)
        conn = duckdb.connect(":memory:")

        # 2. Load CSVs
        loader = CsvLoader(conn)
        with err_console.status("[bold green]Loading CSV files...") as status:
            cols1 = loader.load_csv(file1, "table1")
            cols2 = loader.load_csv(file2, "table2")
            err_console.log(f"Loaded {file1.name} with {len(cols1)} columns.")
            err_console.log(f"Loaded {file2.name} with {len(cols2)} columns.")

        # 3. Compute Diff
        engine = DiffEngine(conn)
        with err_console.status("[bold green]Computing differences...") as status:
            result = engine.compute_diff(
                "table1",
                "table2",
                key_col=key,
                columns=columns,
                fuzzy_threshold=fuzzy_threshold
            )
            err_console.log("Diff computation complete.")

        # 4. Generate Report
        report = generate_report(result, format=format)

        # 5. Output
        if output:
            if format == "rich":
                # For Rich format, output to file implies capturing rendering
                with open(output, "w") as f:
                    temp_console = Console(file=f)
                    temp_console.print(report)
                err_console.print(f"[bold green]Report saved to {output}[/]")
            else:
                # String based formats
                with open(output, "w") as f:
                    f.write(str(report))
                err_console.print(f"[bold green]Report saved to {output}[/]")
        else:
            if format == "rich":
                out_console.print(report)
            else:
                print(report)

    except Exception as e:
        err_console.print(f"[bold red]Error:[/bold red] {e}")
        raise typer.Exit(code=1) from None
    finally:
        if 'conn' in locals():
            conn.close()

if __name__ == "__main__":
    app()
