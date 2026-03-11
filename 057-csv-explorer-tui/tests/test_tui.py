import os
from pathlib import Path

import pytest
from textual.coordinate import Coordinate
from textual.widgets import DataTable, Input

from src.tui import CSVExplorerApp, ExportScreen, StatsScreen


@pytest.mark.asyncio
async def test_tui_startup_with_file(sample_csv: str) -> None:
    app = CSVExplorerApp(sample_csv)
    async with app.run_test() as _:
        table = app.query_one(DataTable)
        assert table.row_count == 3
        assert len(table.columns) == 4


@pytest.mark.asyncio
async def test_tui_filtering(sample_csv: str) -> None:
    app = CSVExplorerApp(sample_csv)
    async with app.run_test() as pilot:
        input_field = app.query_one("#filter_input", Input)
        input_field.value = "score > 90"
        await input_field.action_submit()

        await pilot.pause()

        table = app.query_one(DataTable)
        assert table.row_count == 1
        assert str(table.get_cell_at(Coordinate(0, 2))) == "Bob"


@pytest.mark.asyncio
async def test_tui_open_stats(sample_csv: str) -> None:
    app = CSVExplorerApp(sample_csv)
    async with app.run_test() as pilot:
        app.set_focus(app.query_one(DataTable))
        await pilot.pause()

        await pilot.press("s")
        await pilot.pause()

        assert isinstance(app.screen, StatsScreen)

        stats_table = app.screen.query_one("#stats_table", DataTable)
        assert stats_table.row_count > 0

        await pilot.click("#close")
        await pilot.pause()
        assert not isinstance(app.screen, StatsScreen)


@pytest.mark.asyncio
async def test_tui_open_export(sample_csv: str) -> None:
    app = CSVExplorerApp(sample_csv)
    async with app.run_test() as pilot:
        app.set_focus(app.query_one(DataTable))
        await pilot.pause()

        await pilot.press("e")
        await pilot.pause()
        assert isinstance(app.screen, ExportScreen)

        await pilot.click("#cancel")
        await pilot.pause()
        assert not isinstance(app.screen, ExportScreen)


@pytest.mark.asyncio
async def test_tui_export_flow(sample_csv: str, tmp_path: Path) -> None:
    app = CSVExplorerApp(sample_csv)
    export_file = tmp_path / "tui_export.csv"

    async with app.run_test() as pilot:
        app.set_focus(app.query_one(DataTable))
        await pilot.pause()

        await pilot.press("e")
        await pilot.pause()

        inp = app.screen.query_one("#filename", Input)
        inp.value = str(export_file)

        await pilot.click("#export")
        await pilot.pause()

        assert not isinstance(app.screen, ExportScreen)
        assert os.path.exists(export_file)
