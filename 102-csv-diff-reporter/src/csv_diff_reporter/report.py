import json
from typing import Any, List, Tuple, Union

import pandas as pd
from rich import box
from rich.console import Group
from rich.panel import Panel
from rich.table import Table

from csv_diff_reporter.core import DiffResult


def generate_report(result: DiffResult, format: str = "rich") -> Union[str, Group]:
    """
    Generates a report in the specified format.

    Args:
        result: The DiffResult object containing diff data.
        format: One of 'rich', 'json', 'markdown', 'html'.

    Returns:
        String content for json/markdown/html, or a Rich Group object for 'rich'.
    """
    if format == "json":
        return _to_json(result)
    elif format == "markdown":
        return _to_markdown(result)
    elif format == "html":
        return _to_html(result)
    elif format == "rich":
        return _to_rich_group(result)
    else:
        raise ValueError(f"Unknown format: {format}")

def _to_json(result: DiffResult) -> str:
    data = {
        "stats": result.stats,
        "schema": result.schema,
        "added": result.added.to_dict(orient="records"),
        "removed": result.removed.to_dict(orient="records"),
        "changed": result.changed.to_dict(orient="records"),
        "fuzzy": result.fuzzy.to_dict(orient="records")
    }
    return json.dumps(data, indent=2, default=str)

def _to_markdown(result: DiffResult) -> str:
    md = ["# CSV Diff Report\n\n"]

    # Stats
    md.append("## Statistics\n")
    for k, v in result.stats.items():
        md.append(f"- **{k.capitalize()}**: {v}")
    md.append("\n")

    # Sections
    sections: List[Tuple[str, pd.DataFrame]] = [
        ("Added Rows", result.added),
        ("Removed Rows", result.removed),
        ("Changed Rows", result.changed),
        ("Fuzzy Matches", result.fuzzy)
    ]

    for title, df in sections:
        if not df.empty:
            md.append(f"## {title}\n")
            md.append(df.to_markdown(index=False))
            md.append("\n")

    return "\n".join(md)

def _to_html(result: DiffResult) -> str:
    style = (
        "table {border-collapse: collapse; width: 100%;} "
        "th, td {border: 1px solid black; padding: 8px; text-align: left;} "
        "th {background-color: #f2f2f2;}"
    )
    html = [
        f"<html><head><style>{style}</style></head><body>"
    ]
    html.append("<h1>CSV Diff Report</h1>")

    html.append("<h2>Statistics</h2><ul>")
    for k, v in result.stats.items():
        html.append(f"<li><b>{k.capitalize()}</b>: {v}</li>")
    html.append("</ul>")

    sections: List[Tuple[str, pd.DataFrame]] = [
        ("Added Rows", result.added),
        ("Removed Rows", result.removed),
        ("Changed Rows", result.changed),
        ("Fuzzy Matches", result.fuzzy)
    ]

    for title, df in sections:
        if not df.empty:
            html.append(f"<h2>{title}</h2>")
            html.append(df.to_html(index=False, classes="table table-striped"))

    html.append("</body></html>")
    return "\n".join(html)

def _to_rich_group(result: DiffResult) -> Group:
    tables: List[Any] = []

    # Stats Panel
    stats_text = "\n".join(
        [f"[bold]{k.capitalize()}:[/] {v}" for k, v in result.stats.items()]
    )
    tables.append(Panel(stats_text, title="Statistics", expand=False))

    # Added rows (Green)
    if not result.added.empty:
        t = Table(title="Added Rows", box=box.SIMPLE, style="green")
        for c in result.added.columns:
            t.add_column(str(c))
        for _, r in result.added.iterrows():
            t.add_row(*[str(val) for val in r])
        tables.append(t)

    # Removed rows (Red)
    if not result.removed.empty:
        t = Table(title="Removed Rows", box=box.SIMPLE, style="red")
        for c in result.removed.columns:
            t.add_column(str(c))
        for _, r in result.removed.iterrows():
            t.add_row(*[str(val) for val in r])
        tables.append(t)

    # Changed rows (Yellow)
    if not result.changed.empty:
        t = Table(title="Changed Rows", box=box.SIMPLE, style="yellow")
        for c in result.changed.columns:
            t.add_column(str(c))
        for _, r in result.changed.iterrows():
            t.add_row(*[str(val) for val in r])
        tables.append(t)

    # Fuzzy matches (Magenta)
    if not result.fuzzy.empty:
        t = Table(title="Fuzzy Matches", box=box.SIMPLE, style="magenta")
        for c in result.fuzzy.columns:
            t.add_column(str(c))
        for _, r in result.fuzzy.iterrows():
            t.add_row(*[str(val) for val in r])
        tables.append(t)

    return Group(*tables)
