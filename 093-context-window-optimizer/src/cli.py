import sys

import click
from rich.console import Console
from rich.panel import Panel
from rich.table import Table

from .counter import TokenCounter
from .optimizer import ContextOptimizer

console = Console()

@click.group()
def cli() -> None:
    """Context Window Optimizer CLI."""
    pass

def get_input_text(text: str | None, file: str | None) -> str:
    if text:
        return text
    if file:
        try:
            with open(file, "r", encoding="utf-8") as f:
                return f.read()
        except Exception as e:
            console.print(f"[bold red]Error reading file:[/bold red] {e}")
            sys.exit(1)

    # Check if there is piped input
    if not sys.stdin.isatty():
        return sys.stdin.read()

    console.print(
        "[bold red]Error:[/bold red] Please provide text via argument, "
        "--file, or stdin."
    )
    sys.exit(1)

@cli.command()
@click.argument("text", required=False)
@click.option("--file", "-f", help="Path to text file.")
@click.option(
    "--model",
    "-m",
    default="cl100k_base",
    help="Tokenizer model (default: cl100k_base)."
)
def analyze(text: str | None, file: str | None, model: str) -> None:
    """Analyze token count of text."""
    content = get_input_text(text, file)
    counter = TokenCounter(model_name=model)
    count = counter.count(content)

    table = Table(title="Token Analysis")
    table.add_column("Metric", style="cyan")
    table.add_column("Value", style="magenta")

    table.add_row("Model", model)
    table.add_row("Character Count", str(len(content)))
    table.add_row("Token Count", str(count))

    console.print(table)

@cli.command()
@click.argument("text", required=False)
@click.option("--file", "-f", help="Path to text file.")
@click.option(
    "--strategy",
    "-s",
    type=click.Choice(["truncate", "summarize"]),
    required=True,
    help="Optimization strategy."
)
@click.option("--limit", "-l", type=int, required=True, help="Token limit.")
@click.option("--output", "-o", help="Output file path.")
def optimize(
    text: str | None,
    file: str | None,
    strategy: str,
    limit: int,
    output: str | None
) -> None:
    """Optimize text to fit within token limit."""
    content = get_input_text(text, file)

    try:
        optimizer = ContextOptimizer()
        counter = TokenCounter()

        original_tokens = counter.count(content)
        console.print(f"[dim]Original tokens: {original_tokens}[/dim]")

        if strategy == "truncate":
            optimized_text = optimizer.truncate(content, limit)
        elif strategy == "summarize":
            with console.status("[bold green]Summarizing via Anthropic..."):
                optimized_text = optimizer.summarize(content, limit)
        else:
             # Should be handled by click.Choice
            console.print("[red]Invalid strategy[/red]")
            sys.exit(1)

        final_tokens = counter.count(optimized_text)

        # Display stats
        table = Table(title="Optimization Results")
        table.add_column("Metric", style="cyan")
        table.add_column("Original", style="red")
        table.add_column("Optimized", style="green")

        table.add_row("Tokens", str(original_tokens), str(final_tokens))
        table.add_row("Characters", str(len(content)), str(len(optimized_text)))
        console.print(table)

        # Display output
        if output:
            try:
                with open(output, "w", encoding="utf-8") as f:
                    f.write(optimized_text)
                console.print(f"[bold green]Output written to {output}[/bold green]")
            except Exception as e:
                console.print(f"[bold red]Error writing output:[/bold red] {e}")
                sys.exit(1)
        else:
            console.print(
                Panel(optimized_text, title="Optimized Text", border_style="green")
            )

    except Exception as e:
        console.print(f"[bold red]Error during optimization:[/bold red] {e}")
        sys.exit(1)

if __name__ == "__main__":
    cli()
