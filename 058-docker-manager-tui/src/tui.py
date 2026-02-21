import json
import os
from typing import ClassVar

from rich.json import JSON
from rich.text import Text
from textual import work
from textual.app import App, ComposeResult
from textual.binding import Binding
from textual.containers import Container, Horizontal, Vertical
from textual.screen import ModalScreen
from textual.widgets import (
    Button,
    ContentSwitcher,
    DataTable,
    Footer,
    Header,
    Label,
    RichLog,
    Static,
)

from src.docker_client import DockerClient, DockerManagerError


class Sidebar(Vertical):
    def compose(self) -> ComposeResult:
        yield Label("Navigation", classes="sidebar-title")
        yield Button("Containers", id="btn-containers", variant="primary")
        yield Button("Images", id="btn-images")
        yield Button("Volumes", id="btn-volumes")
        yield Static(classes="sidebar-spacer")
        yield Button("Refresh", id="btn-refresh", variant="warning")
        yield Button("Quit", id="btn-quit", variant="error")


class LogScreen(ModalScreen):
    BINDINGS: ClassVar[list] = [("escape", "app.pop_screen", "Close")]

    def __init__(self, title: str, content: str):
        super().__init__()
        self.log_title = title
        self.log_content = content

    def compose(self) -> ComposeResult:
        yield Header(show_clock=True)
        container = Container(id="log-container")
        container.border_title = self.log_title

        log_widget = RichLog(markup=True, wrap=True)
        log_widget.write(self.log_content)

        with container:
            yield log_widget
        yield Footer()


class InspectScreen(ModalScreen):
    BINDINGS: ClassVar[list] = [("escape", "app.pop_screen", "Close")]

    def __init__(self, title: str, content: dict):
        super().__init__()
        self.inspect_title = title
        self.inspect_content = content

    def compose(self) -> ComposeResult:
        yield Header()
        container = Container(id="inspect-container")
        container.border_title = self.inspect_title

        with container:
            # Using Static with Rich renderable for JSON
            yield Static(JSON(json.dumps(self.inspect_content, indent=2)), expand=True)
        yield Footer()


class DockerApp(App):
    CSS = """
    Screen {
        layout: vertical;
    }

    #main-layout {
        height: 1fr;
    }

    Sidebar {
        width: 20;
        background: $surface;
        dock: left;
        padding: 1;
        border-right: vkey $background;
    }

    .sidebar-title {
        text-align: center;
        text-style: bold;
        margin-bottom: 1;
    }

    Sidebar Button {
        width: 100%;
        margin-bottom: 1;
    }

    .sidebar-spacer {
        height: 1fr;
    }

    #content-area {
        height: 1fr;
        padding: 1;
    }

    DataTable {
        height: 1fr;
        border: solid $accent;
    }

    #log-container, #inspect-container {
        width: 80%;
        height: 80%;
        border: thick $accent;
        background: $surface;
        margin: 2 4;
    }
    """

    BINDINGS: ClassVar[list] = [
        Binding("q", "quit", "Quit"),
        Binding("r", "refresh", "Refresh"),
        Binding("s", "start_container", "Start"),
        Binding("t", "stop_container", "Stop"),
        Binding("d", "remove_item", "Remove"),  # Generic remove
        Binding("l", "view_logs", "Logs"),
        Binding("i", "inspect_item", "Inspect"),
        Binding("x", "exec_container", "Exec"),
    ]

    def __init__(self) -> None:
        super().__init__()
        try:
            self.docker_client = DockerClient()
            self.connected = True
        except DockerManagerError:
            self.connected = False

    def compose(self) -> ComposeResult:
        yield Header()
        with Horizontal(id="main-layout"):
            yield Sidebar()
            with Container(id="content-area"):
                if self.connected:
                    with ContentSwitcher(initial="containers", id="switcher"):
                        yield DataTable(id="containers")
                        yield DataTable(id="images")
                        yield DataTable(id="volumes")
                else:
                    yield Static(
                        "Failed to connect to Docker Daemon. Is it running?",
                        id="error-msg",
                    )
        yield Footer()

    def on_mount(self) -> None:
        if self.connected:
            # Setup tables
            c_table = self.query_one("#containers", DataTable)
            c_table.cursor_type = "row"
            c_table.add_columns("ID", "Name", "Image", "Status")

            i_table = self.query_one("#images", DataTable)
            i_table.cursor_type = "row"
            i_table.add_columns("ID", "Tags", "Size (MB)")

            v_table = self.query_one("#volumes", DataTable)
            v_table.cursor_type = "row"
            v_table.add_columns("Name", "Driver", "Mountpoint")

            self.refresh_all()

    @work(exclusive=True)
    async def refresh_all(self) -> None:
        if not self.connected:
            return

        # Refresh Containers
        c_table = self.query_one("#containers", DataTable)
        c_table.clear()
        try:
            containers = self.docker_client.list_containers()
            for c in containers:
                status_style = "green" if c.status == "running" else "red"
                image_tag = (
                    c.image.tags[0]
                    if c.image and c.image.tags
                    else (c.image.short_id if c.image else "N/A")
                )
                c_table.add_row(
                    c.short_id,
                    c.name,
                    image_tag,
                    Text(c.status, style=status_style),
                    key=c.id,  # Use full ID as key
                )
        except Exception as e:
            self.notify(f"Error listing containers: {e}", severity="error")

        # Refresh Images
        i_table = self.query_one("#images", DataTable)
        i_table.clear()
        try:
            images = self.docker_client.list_images()
            for img in images:
                tags = ", ".join(img.tags) if img.tags else "<none>"
                size_mb = f"{img.attrs['Size'] / (1024 * 1024):.1f}"
                i_table.add_row(img.short_id, tags, size_mb, key=img.id)
        except Exception as e:
            self.notify(f"Error listing images: {e}", severity="error")

        # Refresh Volumes
        v_table = self.query_one("#volumes", DataTable)
        v_table.clear()
        try:
            volumes = self.docker_client.list_volumes()
            for v in volumes:
                v_table.add_row(
                    v.name, v.attrs["Driver"], v.attrs["Mountpoint"], key=v.name
                )
        except Exception as e:
            self.notify(f"Error listing volumes: {e}", severity="error")

    def on_button_pressed(self, event: Button.Pressed) -> None:
        if event.button.id == "btn-quit":
            self.exit()
        elif event.button.id == "btn-refresh":
            self.refresh_all()
        elif event.button.id in ["btn-containers", "btn-images", "btn-volumes"]:
            switcher = self.query_one("#switcher", ContentSwitcher)
            switcher.current = event.button.id.replace("btn-", "")

            # Reset variants
            for btn_id in ["btn-containers", "btn-images", "btn-volumes"]:
                self.query_one(f"#{btn_id}", Button).variant = "default"
            # Set active
            self.query_one(f"#{event.button.id}", Button).variant = "primary"

    def get_current_table_and_key(self) -> tuple[str | None, str | None]:
        switcher = self.query_one("#switcher", ContentSwitcher)
        if not switcher.current:
            return None, None

        table = self.query_one(f"#{switcher.current}", DataTable)
        # Check if table has focus or a row is selected (cursor_coordinate)
        # If the cursor is valid, we return the key
        try:
            row_key = table.coordinate_to_cell_key(table.cursor_coordinate).row_key
            return switcher.current, row_key.value
        except Exception:
            return switcher.current, None

    async def action_start_container(self) -> None:
        view, key = self.get_current_table_and_key()
        if view == "containers" and key:
            try:
                self.docker_client.start_container(key)
                self.notify(f"Started container {key}")
                self.refresh_all()
            except DockerManagerError as e:
                self.notify(str(e), severity="error")

    async def action_stop_container(self) -> None:
        view, key = self.get_current_table_and_key()
        if view == "containers" and key:
            try:
                self.docker_client.stop_container(key)
                self.notify(f"Stopped container {key}")
                self.refresh_all()
            except DockerManagerError as e:
                self.notify(str(e), severity="error")

    async def action_remove_item(self) -> None:
        view, key = self.get_current_table_and_key()
        if not key:
            return

        try:
            if view == "containers":
                self.docker_client.remove_container(key, force=True)
                self.notify(f"Removed container {key}")
            elif view == "images":
                self.docker_client.remove_image(key, force=True)
                self.notify(f"Removed image {key}")
            elif view == "volumes":
                self.docker_client.remove_volume(key, force=True)
                self.notify(f"Removed volume {key}")
            self.refresh_all()
        except DockerManagerError as e:
            self.notify(str(e), severity="error")

    async def action_view_logs(self) -> None:
        view, key = self.get_current_table_and_key()
        if view == "containers" and key:
            try:
                logs = self.docker_client.get_logs(key)
                self.push_screen(LogScreen(f"Logs: {key}", logs))
            except DockerManagerError as e:
                self.notify(str(e), severity="error")

    async def action_inspect_item(self) -> None:
        view, key = self.get_current_table_and_key()
        if not key:
            return

        try:
            data = {}
            title = ""
            if view == "containers":
                c = self.docker_client.get_container(key)
                data = c.attrs
                title = f"Inspect Container: {c.name}"
            elif view == "images":
                i = self.docker_client.get_image(key)
                data = i.attrs
                title = f"Inspect Image: {key}"
            elif view == "volumes":
                v = self.docker_client.get_volume(key)
                data = v.attrs
                title = f"Inspect Volume: {v.name}"

            if data:
                self.push_screen(InspectScreen(title, data))
        except Exception as e:
            self.notify(f"Inspect failed: {e}", severity="error")

    async def action_exec_container(self) -> None:
        view, key = self.get_current_table_and_key()
        if view == "containers" and key:
            # We need to suspend the app to run the command in the terminal
            command = f"docker exec -it {key} /bin/sh"
            with self.suspend():
                os.system(command)


if __name__ == "__main__":
    app = DockerApp()
    app.run()
