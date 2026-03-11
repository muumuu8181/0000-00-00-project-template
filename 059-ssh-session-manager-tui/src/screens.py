from textual.app import ComposeResult
from textual.screen import Screen
from textual.widgets import Header, Footer, Button, DataTable, Input, Label, Log
from textual.containers import Container, Horizontal
from typing import Optional
from textual.binding import Binding
from .models import HostProfile
from .storage import ProfileStore
from .ssh import SSHManager

class HostListScreen(Screen):
    BINDINGS = [
        Binding("a", "add_host", "Add Host"),
        Binding("e", "edit_host", "Edit Host"),
        Binding("d", "delete_host", "Delete Host"),
        Binding("c", "connect_host", "Connect"),
        Binding("q", "quit", "Quit"),
    ]

    def __init__(self, store: ProfileStore, ssh_manager: SSHManager):
        super().__init__()
        self.store = store
        self.ssh_manager = ssh_manager

    def compose(self) -> ComposeResult:
        yield Header()
        yield DataTable()
        yield Footer()

    def on_mount(self) -> None:
        table = self.query_one(DataTable)
        table.add_columns("Name", "Hostname", "Username", "Port", "ID")
        self.refresh_table()

    def refresh_table(self) -> None:
        table = self.query_one(DataTable)
        table.clear()
        profiles = self.store.list_profiles()
        for p in profiles:
            table.add_row(p.name, p.hostname, p.username, str(p.port), p.id, key=p.id)

    def on_data_table_row_selected(self, event: DataTable.RowSelected) -> None:
        # Just select, do nothing on single click or maybe connect on enter?
        # Default behavior selects row. We can use bindings to act on selection.
        pass

    def action_connect_host(self) -> None:
        table = self.query_one(DataTable)
        try:
            row_key = table.coordinate_to_cell_key(table.cursor_coordinate).row_key
            if row_key and row_key.value:
                profile_id = row_key.value
                self.app.push_screen(ConnectionScreen(self.ssh_manager, profile_id))
        except Exception:
            pass

    def action_add_host(self) -> None:
        def on_save(profile: Optional[HostProfile]) -> None:
            if profile:
                self.store.add_profile(profile)
                self.refresh_table()

        self.app.push_screen(AddHostScreen(), on_save)

    def action_edit_host(self) -> None:
        table = self.query_one(DataTable)
        try:
            row_key = table.coordinate_to_cell_key(table.cursor_coordinate).row_key
            if row_key and row_key.value:
                profile_id = row_key.value
                profile = self.store.get_profile(profile_id)
                if profile:
                    def on_save(updated_profile: Optional[HostProfile]) -> None:
                        if updated_profile:
                            self.store.add_profile(updated_profile) # Overwrites because ID is same
                            self.refresh_table()

                    self.app.push_screen(AddHostScreen(profile), on_save)
        except Exception:
            pass

    def action_delete_host(self) -> None:
        table = self.query_one(DataTable)
        try:
            row_key = table.coordinate_to_cell_key(table.cursor_coordinate).row_key
            if row_key and row_key.value:
                profile_id = row_key.value
                self.store.delete_profile(profile_id)
                self.refresh_table()
        except Exception:
            pass

    def action_quit(self) -> None:
        self.app.exit()

class AddHostScreen(Screen):
    BINDINGS = [("escape", "cancel", "Cancel")]

    def __init__(self, profile: Optional[HostProfile] = None):
        super().__init__()
        self.profile = profile

    def compose(self) -> ComposeResult:
        yield Header()
        yield Container(
            Label("Name"),
            Input(placeholder="Name", id="name", value=self.profile.name if self.profile else ""),
            Label("Hostname"),
            Input(placeholder="Hostname", id="hostname", value=self.profile.hostname if self.profile else ""),
            Label("Username"),
            Input(placeholder="Username", id="username", value=self.profile.username if self.profile else ""),
            Label("Port"),
            Input(placeholder="22", id="port", value=str(self.profile.port) if self.profile else "22"),
            Label("Password (Optional)"),
            Input(placeholder="Password", id="password", password=True, value=self.profile.password if self.profile else ""),
            Label("Key Path (Optional)"),
            Input(placeholder="/path/to/key", id="key_path", value=self.profile.key_path if self.profile else ""),
            Label("Jump Host ID (Optional)"),
            Input(placeholder="Jump Host ID", id="jump_host_id", value=self.profile.jump_host_id if self.profile else ""),
            Horizontal(
                Button("Save", variant="primary", id="save"),
                Button("Cancel", variant="error", id="cancel"),
                classes="buttons"
            )
        )
        yield Footer()

    def on_button_pressed(self, event: Button.Pressed) -> None:
        if event.button.id == "save":
            self.save_profile()
        elif event.button.id == "cancel":
            self.dismiss()

    def action_cancel(self) -> None:
        self.dismiss()

    def save_profile(self) -> None:
        name = self.query_one("#name", Input).value
        hostname = self.query_one("#hostname", Input).value
        username = self.query_one("#username", Input).value
        port_str = self.query_one("#port", Input).value
        password = self.query_one("#password", Input).value
        key_path = self.query_one("#key_path", Input).value
        jump_host_id = self.query_one("#jump_host_id", Input).value

        if not name or not hostname or not username:
            self.notify("Name, Hostname, and Username are required.", severity="error")
            return

        try:
            port = int(port_str)
        except ValueError:
            self.notify("Port must be a number.", severity="error")
            return

        profile = HostProfile(
            name=name,
            hostname=hostname,
            username=username,
            port=port,
            password=password if password else None,
            key_path=key_path if key_path else None,
            jump_host_id=jump_host_id if jump_host_id else None
        )

        if self.profile:
            profile.id = self.profile.id # Keep ID if editing

        self.dismiss(profile)

class ConnectionScreen(Screen):
    BINDINGS = [("escape", "disconnect", "Disconnect")]

    def __init__(self, ssh_manager: SSHManager, profile_id: str):
        super().__init__()
        self.ssh_manager = ssh_manager
        self.profile_id = profile_id

    def compose(self) -> ComposeResult:
        yield Header()
        yield Log(id="log")
        yield Input(placeholder="Type command...", id="command")
        yield Footer()

    def on_mount(self) -> None:
        log = self.query_one(Log)
        log.write_line(f"Connecting to {self.profile_id}...")
        self.run_worker(self.connect_and_log())

    async def connect_and_log(self) -> None:
        log = self.query_one(Log)
        try:
            self.ssh_manager.connect(self.profile_id)
            log.write_line("Connected successfully.")
        except Exception as e:
            log.write_line(f"Connection failed: {e}")

    async def on_input_submitted(self, event: Input.Submitted) -> None:
        command = event.value
        log = self.query_one(Log)
        event.input.value = ""

        if not command:
            return

        log.write_line(f"> {command}")

        try:
            stdout, stderr = self.ssh_manager.execute_command(self.profile_id, command)
            if stdout:
                log.write(stdout)
            if stderr:
                log.write(stderr)
        except Exception as e:
            log.write_line(f"Error executing command: {e}")

    def action_disconnect(self) -> None:
        self.ssh_manager.disconnect(self.profile_id)
        self.dismiss()
