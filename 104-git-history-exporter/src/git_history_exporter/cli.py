import click
from rich.console import Console
from rich.progress import Progress, SpinnerColumn, TextColumn, BarColumn, TimeRemainingColumn
from datetime import datetime
import os
import sys
from typing import Optional, Iterator
from git import Commit

# Allow running as script by adding src to path if needed, though usually run as module
if __name__ == "__main__" and __package__ is None:
    sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    __package__ = "git_history_exporter"

try:
    from .core import GitLoader
    from .analyzer import Analyzer
    from .exporter import Exporter, RepoStats
except ImportError:
    # Fallback for direct execution if package structure is tricky
    from git_history_exporter.core import GitLoader
    from git_history_exporter.analyzer import Analyzer
    from git_history_exporter.exporter import Exporter, RepoStats

console = Console()

@click.command()
@click.option('--repo', default='.', help='Path to git repository (default: current directory).')
@click.option('--output', required=True, type=click.Path(writable=True), help='Output file path.')
@click.option('--format', 'fmt', type=click.Choice(['csv', 'json', 'html'], case_sensitive=False), help='Output format. If not specified, inferred from extension.')
@click.option('--since', help='Start date (YYYY-MM-DD).')
@click.option('--until', help='End date (YYYY-MM-DD).')
@click.option('--author', help='Filter by author name.')
@click.option('--branch', default='HEAD', help='Branch or revision to analyze.')
def main(repo: str, output: str, fmt: Optional[str], since: Optional[str], until: Optional[str], author: Optional[str], branch: str) -> None:
    """Analyze git history and generate a report."""

    # Determine format
    if not fmt:
        ext = os.path.splitext(output)[1].lower()
        if ext == '.csv':
            fmt = 'csv'
        elif ext == '.json':
            fmt = 'json'
        elif ext == '.html' or ext == '.htm':
            fmt = 'html'
        else:
            console.print("[red]Error: Could not infer format from output extension. Please specify --format.[/red]")
            sys.exit(1)

    # Parse dates
    start_date = None
    if since:
        try:
            start_date = datetime.strptime(since, "%Y-%m-%d")
        except ValueError:
             console.print("[red]Error: Invalid start date format. Use YYYY-MM-DD.[/red]")
             sys.exit(1)

    end_date = None
    if until:
        try:
            end_date = datetime.strptime(until, "%Y-%m-%d")
        except ValueError:
             console.print("[red]Error: Invalid end date format. Use YYYY-MM-DD.[/red]")
             sys.exit(1)

    try:
        loader = GitLoader(repo)
        repo_name = loader.get_repo_name()
        console.print(f"[green]Loaded repository: {repo_name}[/green]")

        analyzer = Analyzer()
        exporter = Exporter()

        with Progress(
            SpinnerColumn(),
            TextColumn("[progress.description]{task.description}"),
            BarColumn(),
            TextColumn("{task.completed} commits"),
            TimeRemainingColumn(),
            console=console
        ) as progress:
            task = progress.add_task("Analyzing commits...", total=None)

            def progress_wrapper(commits: Iterator[Commit]) -> Iterator[Commit]:
                for commit in commits:
                    progress.update(task, advance=1)
                    yield commit

            # Create generator
            commits_gen = loader.get_commits(rev=branch, start_date=start_date, end_date=end_date, author=author)

            # Analyze
            stats = analyzer.analyze(progress_wrapper(commits_gen))

        console.print(f"[green]Analysis complete. Found {stats.total_commits} commits.[/green]")

        console.print(f"Exporting to {fmt.upper()}...")
        if fmt == 'csv':
            exporter.export_csv(stats, output)
        elif fmt == 'json':
            exporter.export_json(stats, output)
        elif fmt == 'html':
            exporter.export_html(stats, output)

        console.print(f"[bold green]Report saved to {output}[/bold green]")

    except Exception as e:
        console.print(f"[red]Error: {e}[/red]")
        sys.exit(1)

if __name__ == "__main__":
    main()
