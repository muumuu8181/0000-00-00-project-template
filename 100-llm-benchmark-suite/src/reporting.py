import pandas as pd
from rich.console import Console
from rich.table import Table

from .models import BenchmarkResult


def results_to_dataframe(results: list[BenchmarkResult]) -> pd.DataFrame:
    data = []
    for r in results:
        data.append(
            {
                "task_id": r.task_id,
                "provider": r.config.provider.value,
                "model": r.config.model_name,
                "score": r.score,
                "latency": r.latency_seconds,
                "cost": r.total_cost,
                "input_tokens": r.input_tokens,
                "output_tokens": r.output_tokens,
                "error": r.error,
            }
        )
    return pd.DataFrame(data)


def print_results_table(results: list[BenchmarkResult]) -> None:
    if not results:
        print("No results to display.")
        return

    console = Console()
    table = Table(title="Benchmark Results")

    table.add_column("Task ID", style="cyan")
    table.add_column("Model", style="magenta")
    table.add_column("Score", justify="right", style="green")
    table.add_column("Latency (s)", justify="right")
    table.add_column("Cost ($)", justify="right")
    table.add_column("Tokens (In/Out)", justify="right")

    for r in results:
        score_str = f"{r.score:.2f}"
        latency_str = f"{r.latency_seconds:.2f}"
        cost_str = f"${r.total_cost:.5f}"
        tokens_str = f"{r.input_tokens}/{r.output_tokens}"

        if r.error:
            score_str = "[red]ERROR[/red]"
            cost_str = "-"

        table.add_row(
            r.task_id,
            f"{r.config.provider.value}/{r.config.model_name}",
            score_str,
            latency_str,
            cost_str,
            tokens_str,
        )

    console.print(table)

    # Summary table
    df = results_to_dataframe(results)
    if not df.empty:
        summary = (
            df.groupby(["provider", "model"])
            .agg({"score": "mean", "latency": "mean", "cost": "sum"})
            .reset_index()
        )

        summary_table = Table(title="Model Summary")
        summary_table.add_column("Provider", style="cyan")
        summary_table.add_column("Model", style="magenta")
        summary_table.add_column("Avg Score", justify="right", style="green")
        summary_table.add_column("Avg Latency (s)", justify="right")
        summary_table.add_column("Total Cost ($)", justify="right")

        for _, row in summary.iterrows():
            summary_table.add_row(
                row["provider"],
                row["model"],
                f"{row['score']:.2f}",
                f"{row['latency']:.2f}",
                f"${row['cost']:.5f}",
            )

        console.print("\n")
        console.print(summary_table)


def export_results_csv(results: list[BenchmarkResult], filepath: str) -> None:
    df = results_to_dataframe(results)
    df.to_csv(filepath, index=False)
    print(f"Results exported to {filepath}")
