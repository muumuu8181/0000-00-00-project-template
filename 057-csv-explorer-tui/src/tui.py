import os
import sys
from typing import Any, Dict, Optional

from textual import on
from textual.app import App, ComposeResult
from textual.binding import Binding
from textual.containers import Horizontal, Vertical
from textual.coordinate import Coordinate
from textual.reactive import reactive
from textual.screen import ModalScreen
from textual.widgets import Button, DataTable, Footer, Header, Input, Label

from src.db import CSVManager


class EditScreen(ModalScreen[Optional[str]]):
    CSS = """
    EditScreen {
        align: center middle;
    }
    #dialog {
        padding: 1 2;
        width: 60;
        height: auto;
        border: solid green;
        background: $surface;
    }
    #buttons {
        width: 100%;
        align: center middle;
        margin-top: 1;
    }
    Button {
        margin: 0 1;
    }
    """

    def __init__(self, value: str, row_id: int, col_name: str):
        super().__init__()
        self.value = value
        self.row_id = row_id
        self.col_name = col_name

    def compose(self) -> ComposeResult:
        yield Vertical(
            Label(f"Edit {self.col_name} (Row ID: {self.row_id})"),
            Input(
                value=str(self.value) if self.value is not None else "", id="edit_input"
            ),
            Horizontal(
                Button("Save", variant="primary", id="save"),
                Button("Cancel", variant="error", id="cancel"),
                id="buttons",
            ),
            id="dialog",
        )

    def on_button_pressed(self, event: Button.Pressed) -> None:
        if event.button.id == "save":
            new_val = self.query_one("#edit_input", Input).value
            self.dismiss(new_val)
        else:
            self.dismiss(None)


class StatsScreen(ModalScreen[None]):
    CSS = """
    StatsScreen {
        align: center middle;
    }
    #dialog {
        padding: 1 2;
        width: 80%;
        height: 80%;
        border: solid blue;
        background: $surface;
    }
    #stats_table {
        height: 1fr;
        margin-bottom: 1;
    }
    """

    def __init__(self, stats: Dict[str, Dict[str, Any]]):
        super().__init__()
        self.stats = stats

    def compose(self) -> ComposeResult:
        yield Vertical(
            Label("Column Statistics"),
            DataTable(id="stats_table"),
            Button("Close", variant="primary", id="close"),
            id="dialog",
        )

    def on_mount(self) -> None:
        table = self.query_one("#stats_table", DataTable)
        table.cursor_type = "row"
        table.add_columns("Column", "Nulls", "Mean", "Median", "Min", "Max")
        for col, data in self.stats.items():
            mean = f"{data.get('mean', ''):.2f}" if data.get("mean") is not None else ""
            median = (
                f"{data.get('median', ''):.2f}"
                if data.get("median") is not None
                else ""
            )
            table.add_row(
                col,
                str(data.get("nulls", "")),
                mean,
                median,
                str(data.get("min", "")),
                str(data.get("max", "")),
            )

    def on_button_pressed(self, event: Button.Pressed) -> None:
        self.dismiss()


class ExportScreen(ModalScreen[Optional[str]]):
    CSS = """
    ExportScreen {
        align: center middle;
    }
    #dialog {
        padding: 1 2;
        width: 60;
        height: auto;
        border: solid yellow;
        background: $surface;
    }
    #buttons {
        width: 100%;
        align: center middle;
        margin-top: 1;
    }
    Button {
        margin: 0 1;
    }
    """

    def compose(self) -> ComposeResult:
        yield Vertical(
            Label("Export to CSV"),
            Input(placeholder="output.csv", id="filename"),
            Horizontal(
                Button("Export", variant="primary", id="export"),
                Button("Cancel", variant="error", id="cancel"),
                id="buttons",
            ),
            id="dialog",
        )

    def on_button_pressed(self, event: Button.Pressed) -> None:
        if event.button.id == "export":
            filename = self.query_one("#filename", Input).value
            self.dismiss(filename)
        else:
            self.dismiss(None)


class CSVExplorerApp(App[None]):
    CSS = """
    DataTable {
        height: 1fr;
    }
    Input#filter_input {
        dock: top;
        margin: 0 1;
    }
    """
    BINDINGS = [
        Binding("q", "quit", "Quit"),
        Binding("s", "show_stats", "Stats"),
        Binding("e", "export", "Export"),
        Binding("r", "refresh", "Refresh"),
    ]

    sort_col: reactive[Optional[str]] = reactive(None)
    sort_asc: reactive[bool] = reactive(True)
    filter_expr: reactive[Optional[str]] = reactive(None)

    def __init__(self, file_path: Optional[str] = None):
        super().__init__()
        self.file_path = file_path
        self.db = CSVManager()

    def compose(self) -> ComposeResult:
        yield Header()
        yield Input(placeholder="SQL Filter (e.g. age > 30)", id="filter_input")
        yield DataTable(cursor_type="cell")
        yield Footer()

    def on_mount(self) -> None:
        if self.file_path:
            if os.path.exists(self.file_path):
                self.load_file(self.file_path)
            else:
                self.notify(f"File not found: {self.file_path}", severity="error")
        else:
            self.notify("No file provided.", severity="warning")

    def load_file(self, path: str) -> None:
        try:
            self.db.load_csv(path)
            self.setup_table()
            self.load_data()
        except Exception as e:
            self.notify(f"Error loading file: {e}", severity="error")

    def setup_table(self) -> None:
        table = self.query_one(DataTable)
        table.clear(columns=True)
        cols = self.db.get_columns()

        # Add _row_id first. We assume it's stable.
        table.add_column("_row_id", key="_row_id")
        for col in cols:
            table.add_column(col, key=col)

    def load_data(self) -> None:
        table = self.query_one(DataTable)
        table.clear()
        try:
            rows = self.db.query_data(
                limit=100,
                sort_col=self.sort_col,
                sort_asc=self.sort_asc,
                filter_expr=self.filter_expr,
            )
            table.add_rows(rows)
        except Exception as e:
            self.notify(f"Query Error: {e}", severity="error")

    @on(Input.Submitted, "#filter_input")
    def update_filter(self, event: Input.Submitted) -> None:
        self.filter_expr = event.value if event.value.strip() else None
        self.load_data()

    @on(DataTable.HeaderSelected)
    def on_header_selected(self, event: DataTable.HeaderSelected) -> None:
        col_key = event.column_key.value
        # key matches what we passed in add_column(key=...)
        if col_key:
            if self.sort_col == col_key:
                self.sort_asc = not self.sort_asc
            else:
                self.sort_col = str(col_key)
                self.sort_asc = True

            self.load_data()
            self.notify(f"Sorted by {col_key} {'ASC' if self.sort_asc else 'DESC'}")

    @on(DataTable.CellSelected)
    def on_cell_selected(self, event: DataTable.CellSelected) -> None:
        table = self.query_one(DataTable)
        row_index = event.coordinate.row

        # Get _row_id (first column, index 0)
        try:
            # First column is always _row_id
            row_id_val = table.get_cell_at(Coordinate(row_index, 0))

            # Use coordinate_to_cell_key to find which column was clicked
            cell_key = table.coordinate_to_cell_key(event.coordinate)
            col_key = str(cell_key.column_key.value)

            if col_key == "_row_id":
                return

            current_val = event.value

            def handle_edit(new_val: Optional[str]) -> None:
                if new_val is not None:
                    try:
                        # row_id_val should be int, but might be str from DataTable?
                        # DuckDB row_number is BIGINT (int).
                        self.db.update_cell(int(row_id_val), col_key, new_val)
                        table.update_cell_at(event.coordinate, new_val)
                        self.notify(f"Updated {col_key}")
                    except Exception as e:
                        self.notify(f"Update failed: {e}", severity="error")

            self.push_screen(
                EditScreen(str(current_val), int(row_id_val), col_key), handle_edit
            )

        except Exception as e:
            self.notify(f"Error selecting cell: {e}", severity="error")

    def action_show_stats(self) -> None:
        try:
            stats = self.db.get_stats()
            self.push_screen(StatsScreen(stats))
        except Exception as e:
            self.notify(f"Stats error: {e}", severity="error")

    def action_export(self) -> None:
        def handle_export(filename: Optional[str]) -> None:
            if filename:
                try:
                    self.db.export_csv(filename)
                    self.notify(f"Exported to {filename}")
                except Exception as e:
                    self.notify(f"Export failed: {e}", severity="error")

        self.push_screen(ExportScreen(), handle_export)

    def action_refresh(self) -> None:
        self.load_data()


if __name__ == "__main__":
    if len(sys.argv) > 1:
        app = CSVExplorerApp(sys.argv[1])
    else:
        app = CSVExplorerApp()
    app.run()
