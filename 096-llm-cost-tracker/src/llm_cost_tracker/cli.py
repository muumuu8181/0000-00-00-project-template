import argparse
import asyncio
import sys
import os

# Add src to path if running directly
sys.path.append(os.getcwd())

from rich.console import Console
from rich.table import Table
from llm_cost_tracker.database import AsyncSessionLocal
from llm_cost_tracker.service import Service

console = Console()

async def list_projects() -> None:
    async with AsyncSessionLocal() as session:
        service = Service(session)
        projects = await service.list_projects()

    table = Table(title="Projects")
    table.add_column("ID", justify="right", style="cyan")
    table.add_column("Name", style="magenta")
    table.add_column("Budget", justify="right", style="green")
    table.add_column("Spend", justify="right", style="red")

    for p in projects:
        table.add_row(
            str(p.id),
            p.name,
            f"${p.budget_limit:.4f}",
            f"${p.current_spend:.4f}"
        )

    console.print(table)

async def create_project(name: str, budget: float) -> None:
    async with AsyncSessionLocal() as session:
        service = Service(session)
        try:
            # Check exist
            existing = await service.get_project_by_name(name)
            if existing:
                 console.print(f"[red]Project '{name}' already exists.[/red]")
                 return

            p = await service.create_project(name, budget)
            console.print(f"[green]Project '{p.name}' created with budget ${p.budget_limit}[/green]")
        except Exception as e:
            console.print(f"[red]Error creating project: {e}[/red]")

def main() -> None:
    parser = argparse.ArgumentParser(description="LLM Cost Tracker CLI")
    subparsers = parser.add_subparsers(dest="command")

    # List
    subparsers.add_parser("list", help="List all projects")

    # Create
    create_parser = subparsers.add_parser("create", help="Create a new project")
    create_parser.add_argument("--name", required=True, help="Project name")
    create_parser.add_argument("--budget", type=float, default=10.0, help="Budget limit")

    args = parser.parse_args()

    if args.command == "list":
        asyncio.run(list_projects())
    elif args.command == "create":
        asyncio.run(create_project(args.name, args.budget))
    else:
        parser.print_help()

if __name__ == "__main__":
    main()
