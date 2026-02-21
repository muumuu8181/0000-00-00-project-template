import asyncio
import csv
from typing import List

import click
from rich.console import Console
from rich.table import Table
from rich.progress import Progress, SpinnerColumn, TextColumn
from rich.panel import Panel

from .models import OpenAIModel, AnthropicModel, GeminiModel, LLMModel, LLMResponse
from .consensus import analyze_consensus, ConsensusResult

console = Console()


async def query_models(query: str) -> List[LLMResponse]:
    models: List[LLMModel] = [
        OpenAIModel(),
        AnthropicModel(),
        GeminiModel(),
    ]

    tasks = [model.generate(query) for model in models]
    return await asyncio.gather(*tasks)


def display_results(responses: List[LLMResponse], consensus: ConsensusResult) -> None:
    # Summary Table
    table = Table(title="Model Responses")
    table.add_column("Model", style="cyan", no_wrap=True)
    table.add_column("Response Preview", style="white")
    table.add_column("Latency (s)", justify="right", style="green")
    table.add_column("Cost ($)", justify="right", style="magenta")

    total_cost = 0.0

    for resp in responses:
        if resp.error:
            table.add_row(
                resp.model_name,
                f"[red]Error: {resp.error}[/red]",
                f"{resp.latency:.2f}",
                "0.0000",
            )
        else:
            preview = (resp.text[:100] + "...") if len(resp.text) > 100 else resp.text
            # Escape square brackets for rich markup
            preview = preview.replace("[", "\\[").replace("]", "\\]")
            table.add_row(
                resp.model_name, preview, f"{resp.latency:.2f}", f"{resp.cost:.6f}"
            )
            total_cost += resp.cost

    console.print(table)
    console.print(f"\n[bold]Total Cost:[/bold] ${total_cost:.6f}\n")

    # Consensus Analysis
    console.print(Panel("[bold]Consensus Analysis[/bold]", style="blue"))

    if not consensus.groups:
        console.print("[yellow]No valid responses to analyze.[/yellow]")
        return

    for i, group in enumerate(consensus.groups, 1):
        models_str = ", ".join(group.models)
        similarity_note = ""
        if group.size > 1:
            similarity_note = " (Agreement)"
        else:
            similarity_note = " (Unique/Disagreement)"

        color = "green" if group.size > 1 else "yellow"

        console.print(
            f"Group {i}: [bold {color}]{models_str}[/bold {color}]{similarity_note}"
        )
        console.print(
            Panel(
                group.representative_text,
                title=f"Representative Answer (from {group.responses[0].model_name})",
            )
        )
        console.print()


def export_to_csv(responses: List[LLMResponse], filepath: str) -> None:
    try:
        with open(filepath, mode="w", newline="", encoding="utf-8") as file:
            writer = csv.writer(file)
            writer.writerow(["Model", "Response", "Latency", "Cost", "Error"])
            for resp in responses:
                writer.writerow(
                    [
                        resp.model_name,
                        resp.text,
                        f"{resp.latency:.4f}",
                        f"{resp.cost:.6f}",
                        resp.error or "",
                    ]
                )
        console.print(f"[green]Successfully exported results to {filepath}[/green]")
    except Exception as e:
        console.print(f"[red]Failed to export to CSV: {e}[/red]")


@click.command()
@click.argument("query")
@click.option("--export", "-e", help="Path to export results as CSV", type=click.Path())
def main(query: str, export: str) -> None:
    """Query multiple LLMs and find consensus."""

    async def run() -> None:
        with Progress(
            SpinnerColumn(),
            TextColumn("[progress.description]{task.description}"),
            transient=True,
        ) as progress:
            progress.add_task(description="Querying models...", total=None)
            responses = await query_models(query)

        consensus = analyze_consensus(responses)
        display_results(responses, consensus)

        if export:
            export_to_csv(responses, export)

    asyncio.run(run())


if __name__ == "__main__":
    main()
