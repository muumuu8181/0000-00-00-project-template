import click
from rich.console import Console
from rich.panel import Panel

from .optimizer import ContextOptimizer
from .token_counter import TokenCounter

console = Console()


@click.group()
def cli() -> None:
    """Context Window Optimizer CLI."""
    pass


@cli.command()
@click.option("--text", help="Text to count tokens for.")
@click.option("--file", type=click.Path(exists=True), help="File to count tokens for.")
@click.option("--model", default="gpt-4", help="Model encoding to use.")
def count(text: str | None, file: str | None, model: str) -> None:
    """Count tokens in text or file."""
    if not text and not file:
        console.print("[red]Error: Please provide either --text or --file.[/red]")
        return

    if file:
        try:
            with open(file, "r", encoding="utf-8") as f:
                text = f.read()
        except Exception as e:
            console.print(f"[red]Error reading file: {e}[/red]")
            return

    # mypy check: text is not None here if we pass the first check
    if text is None:
        text = ""

    try:
        counter = TokenCounter(model_name=model)
        count = counter.count_tokens(text)
        console.print(
            Panel(f"Token Count: [bold cyan]{count}[/bold cyan]", title="Token Counter")
        )
    except Exception as e:
        console.print(f"[red]Error counting tokens: {e}[/red]")


@cli.command()
@click.option("--text", help="Text to optimize.")
@click.option("--file", type=click.Path(exists=True), help="File to optimize.")
@click.option("--limit", required=True, type=int, help="Token limit.")
@click.option(
    "--strategy",
    type=click.Choice(["truncate", "summarize"]),
    default="truncate",
    help="Optimization strategy.",
)
@click.option(
    "--model", default="claude-3-haiku-20240307", help="Model for summarization."
)
def optimize(
    text: str | None, file: str | None, limit: int, strategy: str, model: str
) -> None:
    """Optimize text to fit within token limit."""
    if not text and not file:
        console.print("[red]Error: Please provide either --text or --file.[/red]")
        return

    if file:
        try:
            with open(file, "r", encoding="utf-8") as f:
                text = f.read()
        except Exception as e:
            console.print(f"[red]Error reading file: {e}[/red]")
            return

    if text is None:
        text = ""

    try:
        optimizer = ContextOptimizer(model=model)

        with console.status(f"[bold green]Optimizing using {strategy}..."):
            if strategy == "truncate":
                result = optimizer.truncate(text, limit)
            else:
                result = optimizer.summarize(text, limit)

        token_count = optimizer.token_counter.count_tokens(result)

        console.print(Panel(result, title=f"Optimized Text ({token_count} tokens)"))

    except Exception as e:
        console.print(f"[red]Error during optimization: {e}[/red]")


if __name__ == "__main__":
    cli()
