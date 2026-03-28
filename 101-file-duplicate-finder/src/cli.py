from pathlib import Path
from typing import List, Tuple

import click
from rich.console import Console
from rich.progress import (
    BarColumn,
    Progress,
    SpinnerColumn,
    TaskProgressColumn,
    TextColumn,
)
from rich.prompt import Confirm, IntPrompt
from rich.table import Table

from src.actions import delete_file, hardlink_file
from src.hasher import HashAlgorithm
from src.scanner import find_duplicates, scan_files

console = Console()


def format_size(size: float) -> str:
    for unit in ["B", "KB", "MB", "GB", "TB"]:
        if size < 1024:
            return f"{size:.2f} {unit}"
        size /= 1024
    return f"{size:.2f} PB"


@click.command()
@click.argument(
    "paths", nargs=-1, type=click.Path(exists=True, file_okay=False, dir_okay=True)
)
@click.option(
    "--recursive/--no-recursive", default=True, help="Scan directories recursively."
)
@click.option("--min-size", default=1, help="Minimum file size in bytes to consider.")
@click.option(
    "--hash-algo",
    type=click.Choice(["sha256", "xxhash"]),
    default="sha256",
    help="Hashing algorithm to use.",
)
@click.option(
    "--dry-run", is_flag=True, help="Simulate actions without modifying files."
)
@click.option("--delete", is_flag=True, help="Delete duplicate files (keeps one).")
@click.option("--hardlink", is_flag=True, help="Replace duplicates with hardlinks.")
@click.option(
    "--interactive", is_flag=True, help="Ask for confirmation before deletion/linking."
)
def cli(
    paths: Tuple[str, ...],
    recursive: bool,
    min_size: int,
    hash_algo: str,
    dry_run: bool,
    delete: bool,
    hardlink: bool,
    interactive: bool,
) -> None:
    """Find and manage duplicate files."""
    path_objects: List[Path] = []
    if not paths:
        path_objects = [Path(".")]
    else:
        path_objects = [Path(p) for p in paths]

    if delete and hardlink:
        console.print("[red]Error: Cannot use both --delete and --hardlink.[/red]")
        return

    # If interactive is set but no action, default to delete (with prompts)
    if interactive and not (delete or hardlink):
        console.print(
            "[yellow]Interactive mode selected. Defaulting to deletion.[/yellow]"
        )
        delete = True

    console.print(f"[bold green]Scanning {len(path_objects)} path(s)...[/bold green]")

    with Progress(
        SpinnerColumn(),
        TextColumn("[progress.description]{task.description}"),
        transient=True,
    ) as progress:
        task = progress.add_task("Scanning for file sizes...", total=None)
        size_groups = scan_files(path_objects, min_size=min_size, recursive=recursive)

        count = sum(len(files) for files in size_groups.values())
        progress.update(
            task, description=f"Found {count} files with potential duplicates."
        )

    if not size_groups:
        console.print("No potential duplicates found based on size.")
        return

    console.print(f"Hashing {count} files using {hash_algo}...")

    duplicates = []
    with Progress(
        TextColumn("[progress.description]{task.description}"),
        BarColumn(),
        TaskProgressColumn(),
    ) as progress:
        task = progress.add_task("Hashing...", total=count)

        def update_progress(n: int) -> None:
            progress.update(task, advance=n)

        duplicates = find_duplicates(
            size_groups,
            hash_algo=HashAlgorithm(hash_algo),
            on_progress=update_progress,
        )

    if not duplicates:
        console.print("No duplicates found.")
        return

    total_waste = 0
    duplicate_count = 0

    # Calculate stats first
    for group in duplicates:
        if not group:
            continue
        try:
            size = group[0].stat().st_size
            waste = size * (len(group) - 1)
            total_waste += waste
            duplicate_count += len(group) - 1
        except OSError:
            continue

    table = Table(title="Duplicate Groups")
    table.add_column("Count", style="cyan")
    table.add_column("Size", style="green")
    table.add_column("Files", style="magenta")

    # I'll just show all for now as user requested "Find ... duplicate files".

    for group in duplicates:
        if not group:
            continue
        try:
            size = group[0].stat().st_size
            table.add_row(
                str(len(group)),
                format_size(size),
                "\n".join(str(p) for p in group[:5])
                + ("..." if len(group) > 5 else ""),
            )
        except OSError:
            continue

    console.print(table)
    console.print(
        f"[bold]Found {len(duplicates)} groups with "
        f"{duplicate_count} duplicates.[/bold]"
    )
    console.print(
        f"[bold red]Total potential savings: "
        f"{format_size(float(total_waste))}[/bold red]"
    )

    if not (delete or hardlink):
        console.print("Use --delete, --hardlink, or --interactive to take action.")
        return

    # Action Phase
    saved_bytes = 0

    for group in duplicates:
        if not group:
            continue

        # Sort files in group by modification time (oldest first)
        try:
            group.sort(key=lambda p: p.stat().st_mtime)
        except OSError:
            # If sorting fails due to file missing, skip group or handle gracefully
            continue

        keep = group[0]
        others = group[1:]

        if interactive:
            console.print(f"\n[bold]Group ({format_size(keep.stat().st_size)}):[/bold]")
            for i, p in enumerate(group):
                console.print(f"  {i + 1}. {p}")

            # Default to keeping the first one (oldest)
            choice = IntPrompt.ask(
                "Select file to KEEP (others will be processed), or 0 to skip",
                default=1,
                show_default=True,
            )

            if choice == 0:
                continue

            if 1 <= choice <= len(group):
                keep_idx = choice - 1
                keep = group[keep_idx]
                others = group[:keep_idx] + group[keep_idx + 1 :]
            else:
                console.print("[red]Invalid selection. Skipping.[/red]")
                continue

        # Perform action
        action_name = "delete" if delete else "hardlink"
        if interactive:
            if not Confirm.ask(
                f"  {action_name.capitalize()} {len(others)} duplicates?"
            ):
                continue

        for other in others:
            success = False
            if delete:
                if delete_file(other, dry_run=dry_run):
                    success = True
            elif hardlink:
                if hardlink_file(keep, other, dry_run=dry_run):
                    success = True

            if success:
                try:
                    saved_bytes += other.stat().st_size
                except OSError:
                    pass

    if dry_run:
        console.print(
            f"\n[bold yellow][Dry Run] Would save: "
            f"{format_size(float(saved_bytes))}[/bold yellow]"
        )
    else:
        console.print(
            f"\n[bold green]Action complete. Saved: "
            f"{format_size(float(saved_bytes))}[/bold green]"
        )


if __name__ == "__main__":
    cli()
