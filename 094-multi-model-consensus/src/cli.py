import asyncio
import csv
from typing import List

import click
from dotenv import load_dotenv
from rich.console import Console
from rich.progress import Progress, SpinnerColumn, TextColumn
from rich.table import Table

from .consensus import analyze_consensus
from .models import LLMResponse
from .providers.anthropic import AnthropicProvider
from .providers.gemini import GeminiProvider
from .providers.openai import OpenAIProvider

load_dotenv()

console = Console()


async def run_queries(prompt: str) -> List[LLMResponse]:
    providers = [OpenAIProvider(), AnthropicProvider(), GeminiProvider()]

    tasks = [provider.generate(prompt) for provider in providers]
    return await asyncio.gather(*tasks)


@click.command()
@click.option("--prompt", "-p", required=True, help="The prompt to send to LLMs.")
@click.option("--csv-file", "-c", help="Path to save results as CSV.")
def cli(prompt: str, csv_file: str) -> None:
    """Multi-Model Consensus Tool."""

    with Progress(
        SpinnerColumn(),
        TextColumn("[progress.description]{task.description}"),
        transient=True,
    ) as progress:
        progress.add_task(description="Querying LLMs...", total=None)
        # run async within sync click
        responses = asyncio.run(run_queries(prompt))

    result = analyze_consensus(responses)

    # Display Results
    table = Table(title="LLM Consensus Analysis")
    table.add_column("Provider", style="cyan")
    table.add_column("Status", style="magenta")
    table.add_column("Latency (s)", justify="right")
    table.add_column("Cost ($)", justify="right")
    table.add_column("Similarity Score", justify="right")
    table.add_column("Content Preview", style="green")

    for r in result.responses:
        status = "Error" if r.error else "Success"
        latency = f"{r.latency:.2f}"
        cost = f"{r.cost:.6f}"
        score = f"{result.similarity_scores.get(r.provider, 0.0):.2f}"
        content = (
            r.error
            if r.error
            else (r.content[:100] + "..." if len(r.content) > 100 else r.content)
        )

        table.add_row(r.provider, status, latency, cost, score, content)

    console.print(table)

    console.print(f"\n[bold]Consensus Provider:[/bold] {result.consensus_provider}")
    console.print(f"[bold]Total Cost:[/bold] ${result.total_cost:.6f}")
    console.print(f"[bold]Avg Latency:[/bold] {result.avg_latency:.2f}s")

    if csv_file:
        try:
            with open(csv_file, "w", newline="", encoding="utf-8") as f:
                writer = csv.writer(f)
                writer.writerow(
                    [
                        "Provider",
                        "Status",
                        "Latency",
                        "Cost",
                        "Similarity",
                        "Content",
                        "Error",
                    ]
                )
                for r in result.responses:
                    writer.writerow(
                        [
                            r.provider,
                            "Error" if r.error else "Success",
                            f"{r.latency:.2f}",
                            f"{r.cost:.6f}",
                            f"{result.similarity_scores.get(r.provider, 0.0):.2f}",
                            r.content,
                            r.error or "",
                        ]
                    )
            console.print(f"\n[green]Results saved to {csv_file}[/green]")
        except Exception as e:
            console.print(f"\n[red]Failed to save CSV: {e}[/red]")


if __name__ == "__main__":
    cli()
