from rich.filesize import decimal as fmt_bytes
from textual.app import App, ComposeResult
from textual.binding import Binding
from textual.containers import Horizontal, Vertical
from textual.widgets import DataTable, Footer, Header, Label, Sparkline

from .monitor import ProcessInfo, SystemMonitor


class ProcessMonitorApp(App[None]):
    CSS = """
    Screen {
        layout: vertical;
    }

    Header {
        dock: top;
    }

    Footer {
        dock: bottom;
    }

    .sparkline-container {
        height: 10;
        width: 100%;
        border: solid green;
        margin-bottom: 1;
        layout: grid;
        grid-size: 2 1;
        grid-columns: 1fr 1fr;
    }

    .spark-box {
        height: 100%;
        width: 100%;
        padding: 0 1;
    }

    Sparkline {
        width: 100%;
        height: 100%;
        color: blue;
    }

    #cpu-spark {
        color: green;
    }

    #mem-spark {
        color: yellow;
    }

    DataTable {
        width: 100%;
        height: 1fr;
        border: solid blue;
    }
    """

    BINDINGS = [
        Binding("q", "quit", "Quit"),
        Binding("k", "kill_process", "Kill Process"),
        Binding("s", "sort_cpu", "Sort by CPU"),
        Binding("m", "sort_mem", "Sort by Mem"),
        Binding("p", "sort_pid", "Sort by PID"),
    ]

    def compose(self) -> ComposeResult:
        yield Header()
        with Horizontal(classes="sparkline-container"):
            with Vertical(classes="spark-box"):
                yield Label("CPU History (%)")
                yield Sparkline(id="cpu-spark", summary_function=max)
            with Vertical(classes="spark-box"):
                yield Label("Memory History (%)")
                yield Sparkline(id="mem-spark", summary_function=max)

        yield DataTable(id="proc-table")
        yield Footer()

    def on_mount(self) -> None:
        self.monitor = SystemMonitor()
        self.table = self.query_one(DataTable)

        # Add columns with keys for easier update
        self.col_keys = self.table.add_columns(
            "PID", "Name", "User", "CPU %", "Mem %", "Read", "Write", "Status", "Threads"
        )

        self.table.cursor_type = "row"
        self.table.zebra_stripes = True

        # Initial update
        self.update_monitor()

        # Periodic update
        self.set_interval(1.0, self.update_monitor)

    def update_monitor(self) -> None:
        stats = self.monitor.get_system_stats()
        procs = self.monitor.get_processes()

        # Update Sparklines
        self.query_one("#cpu-spark", Sparkline).data = stats.cpu_history
        self.query_one("#mem-spark", Sparkline).data = stats.memory_history

        # Update Table
        self.update_table(procs)

    def update_table(self, procs: list[ProcessInfo]) -> None:
        table = self.table

        # Get current keys as strings. table.rows.keys() returns list[RowKey]
        current_rows = {k.value for k in table.rows.keys() if k.value is not None}
        new_pids = {str(p.pid) for p in procs}

        # 1. Remove dead processes
        for dead_pid in current_rows - new_pids:
            table.remove_row(dead_pid)

        # 2. Add or Update processes
        for p in procs:
            pid_str = str(p.pid)

            # Format data
            row_data = [
                p.pid,
                p.name,
                p.username,
                f"{p.cpu_percent:.1f}",
                f"{p.memory_percent:.1f}",
                fmt_bytes(p.read_bytes),
                fmt_bytes(p.write_bytes),
                p.status,
                p.num_threads,
            ]

            if pid_str not in current_rows:
                table.add_row(*row_data, key=pid_str)
            else:
                # Update existing row cells
                for col_idx, value in enumerate(row_data):
                    col_key = self.col_keys[col_idx]
                    table.update_cell(pid_str, col_key, value)

    def action_sort_cpu(self) -> None:
        # Sort by CPU column (index 3), parse float
        self.table.sort(self.col_keys[3], key=lambda x: float(x))

    def action_sort_mem(self) -> None:
        # Sort by Mem column (index 4), parse float
        self.table.sort(self.col_keys[4], key=lambda x: float(x))

    def action_sort_pid(self) -> None:
        # Sort by PID column (index 0), parse int
        self.table.sort(self.col_keys[0], key=lambda x: int(x))

    def action_kill_process(self) -> None:
        if not self.table.cursor_coordinate:
            return

        # Get selected row key
        try:
            row_key = self.table.coordinate_to_cell_key(self.table.cursor_coordinate).row_key
        except Exception:
            return

        if not row_key or not row_key.value:
            return

        try:
            pid = int(row_key.value)
            success = self.monitor.kill_process(pid)
            if success:
                self.notify(f"Killed process {pid}")
                self.table.remove_row(row_key)
            else:
                self.notify(f"Failed to kill process {pid}", severity="error")
        except ValueError:
            self.notify("Invalid PID selected", severity="error")
