from typing import List

import pandas as pd
from rich.console import Console
from rich.table import Table

from .models import BenchmarkResult


def create_dataframe(results: List[BenchmarkResult]) -> pd.DataFrame:
    data = [r.model_dump() for r in results]
    return pd.DataFrame(data)


def print_report(results: List[BenchmarkResult]) -> None:
    console = Console()
    df = create_dataframe(results)

    if df.empty:
        console.print("[yellow]No results to display[/yellow]")
        return

    # Summary Table
    # Group by model_name and calculate means/sums
    summary = (
        df.groupby("model_name")
        .agg(
            {
                "score": "mean",
                "latency_seconds": "mean",
                "cost_usd": "sum",
                "task_id": "count",
            }
        )
        .reset_index()
    )

    table = Table(title="Benchmark Summary")
    table.add_column("Model", style="cyan")
    table.add_column("Avg Score", justify="right", style="green")
    table.add_column("Avg Latency (s)", justify="right", style="magenta")
    table.add_column("Total Cost ($)", justify="right", style="yellow")
    table.add_column("Tasks", justify="right")

    for _, row in summary.iterrows():
        table.add_row(
            str(row["model_name"]),
            f"{row['score']:.2f}",
            f"{row['latency_seconds']:.2f}",
            f"${row['cost_usd']:.6f}",
            str(row["task_id"]),
        )

    console.print(table)

    # Detailed Failure Table
    failures = df[df["score"] < 1.0]
    if not failures.empty:
        console.print("\n[bold red]Failures / Imperfect Scores:[/bold red]")
        fail_table = Table(show_lines=True)
        fail_table.add_column("Task ID")
        fail_table.add_column("Model")
        fail_table.add_column("Score")
        fail_table.add_column("Error/Response")

        for _, row in failures.iterrows():
            content = (
                row["error"]
                if row["error"]
                else row["response_text"][:100]
                + ("..." if len(row["response_text"]) > 100 else "")
            )
            fail_table.add_row(
                str(row["task_id"]),
                str(row["model_name"]),
                f"{row['score']:.2f}",
                str(content),
            )
        console.print(fail_table)
