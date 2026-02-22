from pathlib import Path
from typing import Optional

import click
import humanize
from rich import box
from rich.console import Console
from rich.panel import Panel
from rich.progress import Progress, SpinnerColumn, TextColumn
from rich.table import Table

from .analyzer import LogAnalyzer
from .parsers import ApacheParser, JsonParser, LogParser, NginxParser, RegexParser

console = Console()


def get_parser(format_type: str, pattern: Optional[str] = None) -> LogParser:
    if format_type == "json":
        return JsonParser()
    elif format_type == "apache":
        return ApacheParser()
    elif format_type == "nginx":
        return NginxParser()
    elif format_type == "regex":
        if not pattern:
            raise click.UsageError("--pattern is required when format is 'regex'")
        try:
            return RegexParser(pattern)
        except ValueError as e:
            raise click.UsageError(str(e)) from e
    else:
        raise click.UsageError(f"Unknown format: {format_type}")


@click.command()
@click.argument("logfile", type=click.Path(exists=True, path_type=Path))
@click.option(
    "--format",
    "-f",
    "format_type",
    type=click.Choice(["json", "apache", "nginx", "regex"]),
    default="nginx",
    help="Log format type.",
)
@click.option("--pattern", "-p", help="Regex pattern (required for 'regex' format).")
@click.option(
    "--threshold-error",
    type=float,
    default=5.0,
    help="Error rate threshold (%) for anomaly detection.",
)
@click.option(
    "--threshold-latency",
    type=float,
    default=500.0,
    help="P95 Latency threshold (ms) for anomaly detection.",
)
def main(
    logfile: Path,
    format_type: str,
    pattern: Optional[str],
    threshold_error: float,
    threshold_latency: float,
) -> None:
    """Analyze application log files."""

    console.print(
        Panel.fit(f"[bold blue]Log Analyzer[/bold blue]\nAnalyzing: {logfile}")
    )

    try:
        parser = get_parser(format_type, pattern)
    except click.UsageError as e:
        console.print(f"[bold red]Error:[/bold red] {e}")
        return

    entries = []
    try:
        with Progress(
            SpinnerColumn(),
            TextColumn("[progress.description]{task.description}"),
            console=console,
            transient=True,
        ) as progress:
            progress.add_task(description="Parsing logs...", total=None)
            entries = list(parser.parse_file(logfile))
    except Exception as e:
        console.print(f"[bold red]Error parsing file:[/bold red] {e}")
        return

    if not entries:
        console.print("[yellow]No valid log entries found.[/yellow]")
        return

    analyzer = LogAnalyzer(entries)

    # 1. General Stats
    grid = Table.grid(expand=True)
    grid.add_column()
    grid.add_column(justify="right")

    total = analyzer.total_requests
    error_rate = analyzer.calculate_error_rate()
    percentiles = analyzer.calculate_response_time_percentiles([50, 95, 99])

    grid.add_row("Total Requests:", f"[bold]{humanize.intcomma(total)}[/bold]")
    color = "red" if error_rate > threshold_error else "green"
    grid.add_row("Error Rate:", f"[bold {color}]{error_rate:.2f}%[/bold {color}]")
    grid.add_row("P50 Latency:", f"{percentiles['p50']:.2f}ms")
    grid.add_row("P95 Latency:", f"{percentiles['p95']:.2f}ms")
    grid.add_row("P99 Latency:", f"{percentiles['p99']:.2f}ms")

    console.print(Panel(grid, title="General Metrics", border_style="blue"))

    # 2. Top Endpoints
    table = Table(title="Top 5 Endpoints", box=box.SIMPLE)
    table.add_column("Path", style="cyan")
    table.add_column("Requests", justify="right")
    table.add_column("% of Total", justify="right")

    top_endpoints = analyzer.get_top_endpoints(5)
    for path, count in top_endpoints:
        pct = (count / total) * 100
        table.add_row(path, humanize.intcomma(count), f"{pct:.1f}%")

    console.print(table)

    # 3. Anomalies
    anomalies = analyzer.detect_anomalies(threshold_error, threshold_latency)
    if anomalies:
        console.print()
        console.print("[bold red]DETECTED ANOMALIES:[/bold red]")
        for anomaly in anomalies:
            console.print(f" ⚠️  {anomaly}", style="red")
    else:
        console.print()
        console.print("[bold green]No anomalies detected.[/bold green]")


if __name__ == "__main__":
    main()
