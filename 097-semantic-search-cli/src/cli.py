import os
import click
from dotenv import load_dotenv
from rich.console import Console
from rich.table import Table
from rich.panel import Panel
from rich.markdown import Markdown

from src.core import DocumentProcessor, SearchEngine

# Load environment variables
load_dotenv()

console = Console()

@click.group()
def cli():
    """Semantic Search CLI"""
    pass

@cli.command()
@click.argument('path', type=click.Path(exists=True, file_okay=False))
def index(path: str):
    """Index a directory of documents."""
    db_path = os.getenv('CHROMA_DB_PATH', './chroma_db')
    model_name = os.getenv('EMBEDDING_MODEL', 'all-MiniLM-L6-v2')

    console.print("[bold green]Initializing search engine...[/bold green]")
    try:
        engine = SearchEngine(db_path=db_path, model_name=model_name)
    except Exception as e:
        console.print(f"[bold red]Error initializing engine: {e}[/bold red]")
        return

    console.print(f"Scanning directory: [blue]{path}[/blue]")
    try:
        documents = DocumentProcessor.process_directory(path)
    except Exception as e:
        console.print(f"[bold red]Error processing directory: {e}[/bold red]")
        return

    if not documents:
        console.print("[yellow]No supported documents found.[/yellow]")
        return

    console.print(f"Found [bold]{len(documents)}[/bold] documents. Generating embeddings and indexing...")

    try:
        with console.status("[bold green]Indexing documents...[/bold green]"):
            count = engine.index_documents(documents)
        console.print(f"[bold green]Successfully indexed {count} documents![/bold green]")
    except Exception as e:
        console.print(f"[bold red]Error during indexing: {e}[/bold red]")


@cli.command()
@click.argument('query')
@click.option('--limit', '-l', default=5, help='Number of results to return.')
def search(query: str, limit: int):
    """Search for documents matching the query."""
    db_path = os.getenv('CHROMA_DB_PATH', './chroma_db')
    model_name = os.getenv('EMBEDDING_MODEL', 'all-MiniLM-L6-v2')

    try:
        engine = SearchEngine(db_path=db_path, model_name=model_name)
    except Exception as e:
        console.print(f"[bold red]Error initializing engine: {e}[/bold red]")
        return

    console.print(f"Searching for: [italic]'{query}'[/italic]")

    try:
        results = engine.search(query, n_results=limit)
    except Exception as e:
        console.print(f"[bold red]Error during search: {e}[/bold red]")
        return

    if not results:
        console.print("[yellow]No results found.[/yellow]")
        return

    table = Table(title="Search Results (lower distance is better)")
    table.add_column("Distance", style="cyan", width=10)
    table.add_column("File", style="magenta")
    table.add_column("Snippet", style="white")

    for res in results:
        score = f"{res['distance']:.4f}"
        filename = str(res['metadata'].get('filename', 'Unknown'))
        # Show a snippet of the text (first 200 chars)
        text_snippet = res['text'][:200].replace('\n', ' ') + "..."
        table.add_row(score, filename, text_snippet)

    console.print(table)

    # Detail view for top result
    if results:
        top_res = results[0]
        console.print("\n[bold]Top Result Content:[/bold]")
        console.print(Panel(Markdown(top_res['text']), title=str(top_res['metadata'].get('path', 'Unknown')), border_style="green"))

if __name__ == '__main__':
    cli()
