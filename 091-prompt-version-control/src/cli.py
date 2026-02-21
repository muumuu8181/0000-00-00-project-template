import click
import sys
from rich.console import Console
from rich.table import Table
from .repository import Repository

console = Console()


@click.group()
def cli() -> None:
    """Prompt Version Control System"""
    pass


@cli.command()
def init() -> None:
    """Initialize a new PVC repository."""
    repo = Repository()
    try:
        repo.init()
        console.print("[green]Initialized empty PVC repository in .pvc/[/green]")
    except Exception as e:
        console.print(f"[red]Error: {e}[/red]")
        sys.exit(1)


@cli.command()
@click.argument("file_path")
def add(file_path: str) -> None:
    """Add file contents to the index."""
    repo = Repository()
    try:
        repo.add(file_path)
        console.print(f"[green]Added {file_path}[/green]")
    except Exception as e:
        console.print(f"[red]Error: {e}[/red]")
        sys.exit(1)


@cli.command()
@click.option("-m", "--message", required=True, help="Commit message")
def commit(message: str) -> None:
    """Record changes to the repository."""
    repo = Repository()
    try:
        commit_hash = repo.commit(message)
        console.print(f"[green]Committed {commit_hash[:7]}: {message}[/green]")
    except Exception as e:
        console.print(f"[red]Error: {e}[/red]")
        sys.exit(1)


@cli.command()
def log() -> None:
    """Show commit logs."""
    repo = Repository()
    try:
        commits = repo.log()
        table = Table(show_header=True, header_style="bold magenta")
        table.add_column("Hash", style="dim", width=12)
        table.add_column("Date", justify="right")
        table.add_column("Author", style="green")
        table.add_column("Message")

        for commit in commits:
            table.add_row(
                commit.hash[:7], commit.created_at, commit.author, commit.message
            )
        console.print(table)
    except Exception as e:
        console.print(f"[red]Error: {e}[/red]")
        sys.exit(1)


@cli.command()
@click.argument("name")
def branch(name: str) -> None:
    """Create a new branch."""
    repo = Repository()
    try:
        repo.create_branch(name)
        console.print(f"[green]Created branch {name}[/green]")
    except Exception as e:
        console.print(f"[red]Error: {e}[/red]")
        sys.exit(1)


@cli.command()
@click.argument("name")
def checkout(name: str) -> None:
    """Switch branches or restore working tree files."""
    repo = Repository()
    try:
        repo.checkout(name)
        console.print(f"[green]Switched to branch {name}[/green]")
    except Exception as e:
        console.print(f"[red]Error: {e}[/red]")
        sys.exit(1)


@cli.command()
@click.argument("ref1", default="HEAD")
@click.argument("ref2", required=False)
def diff(ref1: str, ref2: str) -> None:
    """Show changes between commits, commit and working tree, etc."""
    repo = Repository()
    try:
        diff_text = repo.diff(ref1, ref2)
        if diff_text:
            console.print(diff_text)
        else:
            console.print("[yellow]No changes found.[/yellow]")
    except Exception as e:
        console.print(f"[red]Error: {e}[/red]")
        sys.exit(1)


@cli.command()
@click.argument("file_path")
@click.option(
    "--model", default="gpt-3.5-turbo", help="Model to use (openai/anthropic)"
)
@click.option(
    "--input", "input_data", default="", help="Input variable for prompt template"
)
def run(file_path: str, model: str, input_data: str) -> None:
    """Run a prompt using OpenAI/Anthropic API."""
    # Logic will be implemented in executor.py
    from .executor import execute_prompt

    try:
        result = execute_prompt(file_path, model, input_data)
        console.print(f"[bold blue]Output:[/bold blue]\n{result}")
    except Exception as e:
        console.print(f"[red]Error: {e}[/red]")
        sys.exit(1)


if __name__ == "__main__":
    cli()
