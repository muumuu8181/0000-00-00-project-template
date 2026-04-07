from typing import List
from rich.console import Console
from rich.table import Table
from src.models import FileMetrics

def print_metrics(metrics: List[FileMetrics]) -> None:
    """Print metrics in a rich table."""
    console = Console()
    table = Table(title="Code Metrics")

    table.add_column("Filename", style="cyan", no_wrap=True)
    table.add_column("Language", style="magenta")
    table.add_column("LOC", justify="right", style="green")
    table.add_column("Complexity", justify="right", style="yellow")
    table.add_column("Comments %", justify="right", style="blue")
    table.add_column("Avg Func Len", justify="right", style="white")
    table.add_column("Coupling", justify="right", style="red")

    for m in metrics:
        if m.error:
            table.add_row(
                m.filename,
                m.language,
                "-", "-", "-", "-", "-",
                style="dim"
            )
            # Maybe print error below or in a separate section?
            # For now, just mark as skipped/error in the table.
            # Or add a status column?
            # Let's keep it simple. If error, filename is shown, others are empty.
            # But the user might want to know WHY.
            # I'll print errors after the table or use a tooltip? Console doesn't support tooltips easily.
            pass
        else:
            table.add_row(
                m.filename,
                m.language,
                str(m.loc),
                str(m.cyclomatic_complexity),
                f"{m.comment_ratio:.1%}",
                f"{m.function_length:.1f}",
                str(m.coupling),
            )

    console.print(table)

    # Print errors if any
    errors = [m for m in metrics if m.error]
    if errors:
        console.print("\n[bold red]Errors:[/bold red]")
        for m in errors:
            console.print(f"[red]{m.filename}: {m.error}[/red]")
