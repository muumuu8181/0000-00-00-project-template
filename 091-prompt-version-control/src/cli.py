import os
import time

import click
from dotenv import load_dotenv
from rich.console import Console
from rich.syntax import Syntax
from rich.table import Table

from .core import PromptVersionControl

load_dotenv()

console = Console()


@click.group()
def cli() -> None:
    """Prompt Version Control (PVC)"""
    pass


@click.command()
def init() -> None:
    """Initialize a new repository."""
    pvc = PromptVersionControl()
    try:
        pvc.init()
        console.print("[green]Initialized empty PVC repository.[/green]")
    except Exception as e:
        console.print(f"[red]Error: {e}[/red]")


@click.command()
@click.option("-m", "--message", required=True, help="Commit message")
@click.argument("prompt", required=False)
@click.option(
    "-f", "--file", type=click.Path(exists=True), help="Read prompt from file"
)
def commit(message: str, prompt: str, file: str) -> None:
    """Save a snapshot of the prompt."""
    if not prompt and not file:
        console.print(
            "[red]Error: Must provide prompt text as argument or via -f/--file.[/red]"
        )
        return

    if file:
        with open(file, "r") as f:
            prompt_text = f.read()
    else:
        prompt_text = prompt

    pvc = PromptVersionControl()
    try:
        commit_hash = pvc.commit(message, prompt_text)
        console.print(f"[green]Committed {commit_hash[:7]}[/green]")
    except Exception as e:
        console.print(f"[red]Error: {e}[/red]")


@click.command()
@click.option("-n", "--number", default=10, help="Number of commits to show")
def log(number: int) -> None:
    """Show commit logs."""
    pvc = PromptVersionControl()
    try:
        logs = pvc.get_log(number)
        if not logs:
            console.print("[yellow]No commits yet.[/yellow]")
            return

        table = Table(show_header=True, header_style="bold magenta")
        table.add_column("Hash", style="dim", width=12)
        table.add_column("Message")
        table.add_column("Author", style="cyan")
        table.add_column("Date", style="green")

        for commit in logs:
            date_str = time.strftime(
                "%Y-%m-%d %H:%M:%S", time.localtime(commit["timestamp"])
            )
            table.add_row(
                commit["hash"][:8],
                commit["message"] or "",
                commit["author"] or "",
                date_str,
            )

        console.print(table)
    except Exception as e:
        console.print(f"[red]Error: {e}[/red]")


@click.command()
@click.argument("ref1")
@click.argument("ref2")
def diff(ref1: str, ref2: str) -> None:
    """Show diff between two versions."""
    pvc = PromptVersionControl()
    try:
        diff_text = pvc.diff(ref1, ref2)
        if not diff_text:
            console.print("[yellow]No differences.[/yellow]")
            return

        syntax = Syntax(diff_text, "diff", theme="monokai", line_numbers=True)
        console.print(syntax)
    except Exception as e:
        console.print(f"[red]Error: {e}[/red]")


@click.command()
@click.argument("name")
@click.option("--start-point", help="Starting point (branch/commit)", default=None)
def branch(name: str, start_point: str) -> None:
    """Create a new branch."""
    pvc = PromptVersionControl()
    try:
        pvc.create_branch(name, start_point)
        console.print(f"[green]Created branch '{name}'[/green]")
    except Exception as e:
        console.print(f"[red]Error: {e}[/red]")


@click.command()
@click.argument("name")
@click.option("--ref", help="Commit/Branch to tag", default=None)
def tag(name: str, ref: str) -> None:
    """Create a new tag."""
    pvc = PromptVersionControl()
    try:
        pvc.create_tag(name, ref)
        console.print(f"[green]Created tag '{name}'[/green]")
    except Exception as e:
        console.print(f"[red]Error: {e}[/red]")


@click.command()
@click.argument("ref")
def checkout(ref: str) -> None:
    """Switch branches or restore working tree files."""
    pvc = PromptVersionControl()
    try:
        pvc.checkout(ref)
        console.print(f"[green]Switched to '{ref}'[/green]")
    except Exception as e:
        console.print(f"[red]Error: {e}[/red]")


@click.command()
@click.option(
    "--model", default=os.getenv("DEFAULT_MODEL", "gpt-4o"), help="Model to use"
)
def run(model: str) -> None:
    """Execute the current prompt version against an LLM."""
    pvc = PromptVersionControl()
    try:
        # Get current prompt
        logs = pvc.get_log(limit=1)
        if not logs:
            console.print("[red]No prompt found (no commits).[/red]")
            return

        prompt_text = str(logs[0]["prompt_text"])

        console.print(f"[bold]Running prompt against {model}...[/bold]")
        console.print(f"Prompt preview: {prompt_text[:50]}...")

        if "gpt" in model or "o1" in model or "o3" in model:
            from openai import OpenAI

            api_key = os.getenv("OPENAI_API_KEY")
            if not api_key:
                console.print("[red]Error: OPENAI_API_KEY not found.[/red]")
                return
            openai_client = OpenAI(api_key=api_key)
            response = openai_client.chat.completions.create(
                model=model,
                messages=[{"role": "user", "content": prompt_text}],
            )
            content = response.choices[0].message.content
            console.print(f"\n[green]Response:[/green]\n{content}")

        elif "claude" in model:
            from anthropic import Anthropic

            api_key = os.getenv("ANTHROPIC_API_KEY")
            if not api_key:
                console.print("[red]Error: ANTHROPIC_API_KEY not found.[/red]")
                return
            anthropic_client = Anthropic(api_key=api_key)
            message = anthropic_client.messages.create(
                model=model,
                max_tokens=1024,
                messages=[{"role": "user", "content": prompt_text}],
            )

            # Safely access text content
            content = ""
            if message.content and hasattr(message.content[0], "text"):
                content = getattr(message.content[0], "text", "")

            console.print(f"\n[green]Response:[/green]\n{content}")

        else:
            console.print(f"[red]Unsupported model: {model}[/red]")

    except Exception as e:
        console.print(f"[red]Error: {e}[/red]")


# Add commands to group
cli.add_command(init)
cli.add_command(commit)
cli.add_command(log)
cli.add_command(diff)
cli.add_command(branch)
cli.add_command(tag)
cli.add_command(checkout)
cli.add_command(run)


if __name__ == "__main__":
    cli()
