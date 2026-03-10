from typing import List

import click
from rich.console import Console
from rich.table import Table

from .exporter import LogExporter
from .models import LogEntry
from .processor import LogProcessor
from .sources import DockerLogSource, FileLogSource, JournaldLogSource, LogSource

console = Console()


@click.group()
def cli() -> None:
    """Log Aggregator CLI Tool."""
    pass


@cli.command()
@click.option("--file", "-f", multiple=True, help="Path to log file.")
@click.option("--docker", "-d", multiple=True, help="Docker container ID.")
@click.option("--journald", "-j", multiple=True, help="Systemd unit name.")
@click.option(
    "--output",
    "-o",
    help=(
        "Output file path (default: logs.json or report.html depending on format)."
    ),
)
@click.option(
    "--format",
    "-F",
    type=click.Choice(["json", "html", "console"]),
    default="console",
    help="Output format.",
)
@click.option("--level", "-l", help="Filter by log level (INFO, WARN, ERROR).")
@click.option("--trace-id", "-t", help="Filter by trace ID.")
@click.option("--source-filter", "-s", help="Filter by source name (substring match).")
def aggregate(
    file: List[str],
    docker: List[str],
    journald: List[str],
    output: str,
    format: str,
    level: str,
    trace_id: str,
    source_filter: str,
) -> None:
    """Aggregate, correlate, and export logs from multiple sources."""
    sources: List[LogSource] = []

    for f in file:
        sources.append(FileLogSource(f))
    for d in docker:
        sources.append(DockerLogSource(d))
    for j in journald:
        sources.append(JournaldLogSource(j))

    if not sources:
        console.print(
            "[yellow]No sources specified. Use --file, --docker, or "
            "--journald.[/yellow]"
        )
        return

    all_logs: List[LogEntry] = []

    with console.status("[bold green]Fetching logs..."):
        for src in sources:
            try:
                # We can't easily get a string representation of the source object
                # in the loop unless we add __str__ or similar to LogSource.
                # But we can just catch exceptions.
                for entry in src.fetch_logs():
                    all_logs.append(entry)
            except Exception as e:
                console.print(f"[red]Error fetching logs: {e}[/red]")

    processor = LogProcessor(all_logs)

    # Apply filters
    processor = processor.filter_logs(
        level=level,
        trace_id=trace_id,
        source=source_filter
    )

    filtered_logs = processor.to_list()

    if not filtered_logs:
        console.print("[yellow]No logs found matching criteria.[/yellow]")
        return

    if format == "console":
        table = Table(title=f"Aggregated Logs ({len(filtered_logs)} entries)")
        table.add_column("Timestamp", style="cyan", no_wrap=True)
        table.add_column("Level", style="magenta")
        table.add_column("Source", style="green")
        table.add_column("Message")
        table.add_column("Trace ID", style="yellow")

        # Sort for display? Polars might have sorted by timestamp if we didn't
        # strictly enforce it yet.
        # Let's sort in python to be sure for console output.
        filtered_logs.sort(key=lambda x: x.timestamp)

        for log in filtered_logs:
            table.add_row(
                str(log.timestamp),
                log.level,
                log.source,
                log.message,
                log.trace_id or "",
            )
        console.print(table)

    elif format == "json":
        if not output:
            output = "logs.json"
        LogExporter.export_json(filtered_logs, output)
        console.print(
            f"[bold green]Successfully exported {len(filtered_logs)} logs to {output}"
            "[/bold green]"
        )

    elif format == "html":
        if not output:
            output = "report.html"
        LogExporter.export_html(filtered_logs, output)
        console.print(
            f"[bold green]Successfully generated report at {output}[/bold green]"
        )
