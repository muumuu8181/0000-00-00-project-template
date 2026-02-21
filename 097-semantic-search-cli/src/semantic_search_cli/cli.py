from pathlib import Path
from typing import List, Tuple

import click
from rich.console import Console
from rich.table import Table

from .engine import SemanticEngine
from .indexer import read_file_content, walk_directory

console = Console()

@click.group()
def cli() -> None:
    """Semantic Search CLI."""
    pass

@cli.command()
@click.argument("path", type=click.Path(exists=True, file_okay=False, dir_okay=True))
def index(path: str) -> None:
    """Index all text files in the given directory."""
    root_path = Path(path)
    console.print(f"[bold green]Scanning files in {root_path}...[/bold green]")

    files_to_index = list(walk_directory(root_path))
    console.print(f"Found {len(files_to_index)} files.")

    if not files_to_index:
        console.print("[yellow]No text files found to index.[/yellow]")
        return

    engine = SemanticEngine()

    # Process files and index them
    # For better UX, we could batch the reading and indexing to show progress
    # But for simplicity, let's read all then index all (or batch in chunks)

    batch_size = 50
    current_batch: List[Tuple[str, str]] = []

    with click.progressbar(files_to_index, label="Indexing files") as bar:
        for file_path in bar:
            content = read_file_content(file_path)
            if content:
                current_batch.append((str(file_path), content))

            if len(current_batch) >= batch_size:
                engine.index_documents(current_batch)
                current_batch = []

        # Index remaining
        if current_batch:
            engine.index_documents(current_batch)

    console.print("[bold green]Indexing complete![/bold green]")

@cli.command()
@click.argument("query")
@click.option("--limit", "-l", default=5, help="Number of results to return.")
def search(query: str, limit: int) -> None:
    """Search the indexed documents."""
    engine = SemanticEngine()
    results = engine.search(query, n_results=limit)

    if not results:
        console.print("[yellow]No results found.[/yellow]")
        return

    table = Table(title=f"Search Results for '{query}'")
    table.add_column("Score", justify="right", style="cyan", no_wrap=True)
    table.add_column("File", style="magenta")
    table.add_column("Preview", style="white")

    for res in results:
        score = f"{res['score']:.4f}"
        filepath = res['id']
        # Show a snippet of content around the match?
        # Since we don't have the match position easily, we just show the start
        # of the content or just the content itself (truncated).
        content_preview = (
            (res['content'][:200] + "...")
            if len(res['content']) > 200
            else res['content']
        )
        content_preview = content_preview.replace("\n", " ") # Flatten for table

        table.add_row(score, filepath, content_preview)

    console.print(table)

@cli.command()
@click.confirmation_option(prompt="Are you sure you want to clear the database?")
def reset() -> None:
    """Clear the search index."""
    engine = SemanticEngine()
    engine.reset()
    console.print("[bold green]Database cleared.[/bold green]")

if __name__ == "__main__":
    cli()
