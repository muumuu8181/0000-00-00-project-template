import json

import pandas as pd
from rich.console import Console, Group

from csv_diff_reporter.core import DiffResult
from csv_diff_reporter.report import generate_report


def test_generate_report_json() -> None:
    result = DiffResult(
        added=pd.DataFrame({"id": [1], "name": ["Alice"]}),
        removed=pd.DataFrame({"id": [2], "name": ["Bob"]}),
        changed=pd.DataFrame(),
        fuzzy=pd.DataFrame(),
        schema=["id", "name"],
        stats={"added": 1, "removed": 1, "changed": 0, "fuzzy": 0}
    )

    output = generate_report(result, format="json")
    assert isinstance(output, str)
    data = json.loads(output)

    assert data["stats"]["added"] == 1
    assert len(data["added"]) == 1
    assert data["added"][0]["name"] == "Alice"

def test_generate_report_markdown() -> None:
    result = DiffResult(
        added=pd.DataFrame({"id": [1], "name": ["Alice"]}),
        removed=pd.DataFrame(),
        changed=pd.DataFrame(),
        fuzzy=pd.DataFrame(),
        schema=["id", "name"],
        stats={"added": 1, "removed": 0, "changed": 0, "fuzzy": 0}
    )

    output = generate_report(result, format="markdown")
    assert isinstance(output, str)
    assert "# CSV Diff Report" in output
    assert "## Added Rows" in output
    # Check for column presence more loosely
    assert "id" in output
    assert "name" in output
    # Check data presence
    assert "Alice" in output
    assert "|    1 | Alice  |" in output or "| 1 | Alice |" in output.replace(" ", "")

def test_generate_report_rich() -> None:
    result = DiffResult(
        added=pd.DataFrame({"id": [1], "name": ["Alice"]}),
        removed=pd.DataFrame(),
        changed=pd.DataFrame(),
        fuzzy=pd.DataFrame(),
        schema=["id", "name"],
        stats={"added": 1, "removed": 0, "changed": 0, "fuzzy": 0}
    )

    output = generate_report(result, format="rich")
    assert isinstance(output, Group)
    # Rendering check is hard, but we can verify it doesn't crash
    console = Console()
    with console.capture() as capture:
        console.print(output)

    captured = capture.get()
    assert "Added Rows" in captured
    assert "Alice" in captured
