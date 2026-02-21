import os
import logging
from typing import Optional, List

from textual.app import App, ComposeResult
from textual.binding import Binding
from textual.containers import Grid, Horizontal, Vertical
from textual.screen import ModalScreen
from textual.widgets import (
    Button,
    DataTable,
    Footer,
    Header,
    Input,
    Label,
    RichLog,
    Select,
)
from textual import on, work

from src.models import HostProfile
from src.security import CryptoManager, CryptoError
from src.ssh_manager import SSHService
from src.storage import StorageManager

# Configure logging at app level as well to capture UI events if needed
# But SSHService already configures it.
logger = logging.getLogger(__name__)


class ProfileModal(ModalScreen[Optional[HostProfile]]):
    """Modal to add or edit a host profile."""

    def __init__(
        self,
        available_profiles: List[HostProfile],
        profile: Optional[HostProfile] = None,
    ) -> None:
        super().__init__()
        self.profile = profile
        self.available_profiles = available_profiles

    def compose(self) -> ComposeResult:
        # Prepare jump host options
        # format: (label, value)
        jump_host_options = [("None", "")]
        for p in self.available_profiles:
            # Prevent self-reference
            if self.profile and p.id == self.profile.id:
                continue
            jump_host_options.append((f"{p.hostname} ({p.username})", p.id))

        current_jump_host = self.profile.jump_host_id if self.profile else None
        if not current_jump_host:
            current_jump_host = ""  # Select "None"

        yield Grid(
            Label("Hostname:", classes="label"),
            Input(
                value=self.profile.hostname if self.profile else "",
                id="hostname",
                placeholder="example.com",
            ),
            Label("Port:", classes="label"),
            Input(
                value=str(self.profile.port) if self.profile else "22",
                id="port",
                type="integer",
            ),
            Label("Username:", classes="label"),
            Input(
                value=self.profile.username if self.profile else "",
                id="username",
                placeholder="user",
            ),
            Label("Password (Optional):", classes="label"),
            Input(
                value=self.profile.password if self.profile else "",
                id="password",
                password=True,
            ),
            Label("Key Path (Optional):", classes="label"),
            Input(
                value=self.profile.key_path if self.profile else "",
                id="key_path",
                placeholder="/path/to/key",
            ),
            Label("Jump Host (Optional):", classes="label"),
            Select(
                options=jump_host_options,
                value=current_jump_host,
                id="jump_host_id",
                allow_blank=True,  # Actually we use empty string for None
            ),
            Label("Description:", classes="label"),
            Input(
                value=self.profile.description if self.profile else "", id="description"
            ),
            Horizontal(
                Button("Save", variant="primary", id="save"),
                Button("Cancel", variant="error", id="cancel"),
                classes="buttons",
            ),
            id="dialog",
        )

    @on(Button.Pressed, "#save")
    def save_profile(self) -> None:
        hostname = self.query_one("#hostname", Input).value
        port_str = self.query_one("#port", Input).value
        username = self.query_one("#username", Input).value
        password = self.query_one("#password", Input).value
        key_path = self.query_one("#key_path", Input).value
        description = self.query_one("#description", Input).value

        # Select widget returns the value (ID)
        jump_host_select = self.query_one("#jump_host_id", Select)
        jump_host_id = jump_host_select.value
        if jump_host_id == Select.BLANK:
            jump_host_id = None

        if not hostname or not username:
            self.notify("Hostname and Username are required.", severity="error")
            return

        try:
            port = int(port_str)
        except ValueError:
            self.notify("Port must be an integer.", severity="error")
            return

        # If editing, preserve ID
        profile_id = self.profile.id if self.profile else None

        # Create new profile object
        new_profile = HostProfile(
            hostname=hostname,
            username=username,
            port=port,
            password=password if password else None,
            key_path=key_path if key_path else None,
            description=description if description else None,
            jump_host_id=str(jump_host_id) if jump_host_id else None,
        )

        if profile_id:
            new_profile.id = profile_id

        self.dismiss(new_profile)

    @on(Button.Pressed, "#cancel")
    def cancel(self) -> None:
        self.dismiss(None)


class SSHManagerApp(App[None]):
    CSS = """
    Screen {
        align: center middle;
    }

    #dialog {
        grid-size: 2;
        grid-gutter: 1 2;
        grid-rows: auto;
        padding: 0 1;
        width: 70;
        height: auto;
        border: thick $background 80%;
        background: $surface;
    }

    .label {
        height: 3;
        content-align: right middle;
    }

    .buttons {
        width: 100%;
        height: auto;
        align: center bottom;
        column-span: 2;
        margin-top: 1;
    }

    Button {
        margin: 0 1;
    }

    DataTable {
        height: 100%;
        width: 100%;
        border: solid green;
    }

    RichLog {
        height: 100%;
        width: 100%;
        border: solid blue;
        background: $surface;
    }

    #main_container {
        height: 100%;
        width: 100%;
    }

    .left_pane {
        width: 50%;
        height: 100%;
    }

    .right_pane {
        width: 50%;
        height: 100%;
    }
    """

    BINDINGS = [
        Binding("a", "add_profile", "Add Profile"),
        Binding("e", "edit_profile", "Edit Profile"),
        Binding("d", "delete_profile", "Delete Profile"),
        Binding("c", "connect", "Test Connection"),
        Binding("l", "launch", "Launch SSH"),
        Binding("q", "quit", "Quit"),
    ]

    def __init__(self) -> None:
        super().__init__()
        try:
            self.crypto_manager = CryptoManager()
            self.storage_manager = StorageManager(self.crypto_manager)
            self.ssh_service = SSHService()
        except CryptoError as e:
            print(f"Startup Error: {e}")
            pass

    def compose(self) -> ComposeResult:
        yield Header()
        yield Horizontal(
            Vertical(DataTable(id="hosts_table"), classes="left_pane"),
            Vertical(
                RichLog(id="log", wrap=True, highlight=True, markup=True),
                classes="right_pane",
            ),
            id="main_container",
        )
        yield Footer()

    def on_mount(self) -> None:
        if not hasattr(self, "storage_manager"):
            self.notify(
                "Failed to initialize security/storage. Check .env.",
                severity="error",
                timeout=10,
            )
            return

        table = self.query_one(DataTable)
        table.cursor_type = "row"
        table.add_columns("Hostname", "User", "Port", "Desc")
        self.refresh_table()

    def refresh_table(self) -> None:
        table = self.query_one(DataTable)
        table.clear()
        try:
            profiles = self.storage_manager.load_profiles()
            for p in profiles:
                table.add_row(
                    p.hostname, p.username, str(p.port), p.description or "", key=p.id
                )
        except Exception as e:
            self.notify(f"Error loading profiles: {e}", severity="error")

    def _get_selected_row_key(self) -> Optional[str]:
        table = self.query_one(DataTable)
        if table.row_count == 0:
            return None
        try:
            coordinate = table.cursor_coordinate
            cell_key = table.coordinate_to_cell_key(coordinate)
            return str(cell_key.row_key.value)
        except Exception:
            return None

    @work
    async def action_add_profile(self) -> None:
        profiles = self.storage_manager.load_profiles()

        def handle_result(profile: Optional[HostProfile]) -> None:
            if profile:
                self.storage_manager.add_profile(profile)
                self.refresh_table()
                self.notify(f"Added {profile.hostname}")

        await self.push_screen(ProfileModal(available_profiles=profiles), handle_result)

    @work
    async def action_edit_profile(self) -> None:
        key = self._get_selected_row_key()
        if not key:
            self.notify("Select a row first.", severity="warning")
            return

        profiles = self.storage_manager.load_profiles()
        profile = next((p for p in profiles if p.id == key), None)

        if not profile:
            self.notify("Profile not found!", severity="error")
            return

        def handle_result(updated_profile: Optional[HostProfile]) -> None:
            if updated_profile:
                self.storage_manager.update_profile(updated_profile)
                self.refresh_table()
                self.notify(f"Updated {updated_profile.hostname}")

        await self.push_screen(
            ProfileModal(available_profiles=profiles, profile=profile), handle_result
        )

    def action_delete_profile(self) -> None:
        key = self._get_selected_row_key()
        if not key:
            self.notify("Select a row first.", severity="warning")
            return

        self.storage_manager.remove_profile(key)
        self.refresh_table()
        self.notify("Profile deleted.")

    def action_connect(self) -> None:
        key = self._get_selected_row_key()
        if not key:
            self.notify("Select a row first.", severity="warning")
            return

        self.run_worker(lambda: self._connect_task(key), thread=True)

    def _connect_task(self, row_key: str) -> None:
        profiles = self.storage_manager.load_profiles()
        profile = next((p for p in profiles if p.id == row_key), None)

        if not profile:
            self.call_from_thread(self.notify, "Profile not found!", severity="error")
            return

        jump_host = None
        if profile.jump_host_id:
            jump_host = next(
                (p for p in profiles if p.id == profile.jump_host_id), None
            )
            if not jump_host:
                self.call_from_thread(
                    self.notify, "Jump Host not found!", severity="warning"
                )

        log = self.query_one(RichLog)
        msg = f"[bold yellow]Connecting to {profile.hostname}"
        if jump_host:
            msg += f" via {jump_host.hostname}"
        msg += "...[/]"

        self.call_from_thread(log.write, msg)
        logger.info(
            f"Connecting to {profile.hostname} (Jump Host: {jump_host.hostname if jump_host else 'None'})"
        )

        result = self.ssh_service.test_connection(profile, jump_host)

        if result.success:
            self.call_from_thread(log.write, f"[bold green]{result.message}[/]")
            self.call_from_thread(log.write, result.output)
            self.call_from_thread(
                self.notify, "Connection Successful", severity="information"
            )
        else:
            self.call_from_thread(log.write, f"[bold red]{result.message}[/]")
            if result.output:
                self.call_from_thread(log.write, result.output)
            self.call_from_thread(self.notify, "Connection Failed", severity="error")

    def action_launch(self) -> None:
        key = self._get_selected_row_key()
        if not key:
            self.notify("Select a row first.", severity="warning")
            return

        profiles = self.storage_manager.load_profiles()
        profile = next((p for p in profiles if p.id == key), None)

        if not profile:
            self.notify("Profile not found!", severity="error")
            return

        jump_host = None
        if profile.jump_host_id:
            jump_host = next(
                (p for p in profiles if p.id == profile.jump_host_id), None
            )

        cmd = self.ssh_service.create_terminal_command(profile, jump_host)

        self.notify(f"Launching: {cmd}")
        logger.info(f"Launching terminal command: {cmd}")

        # Suspend the TUI and run the command
        with self.suspend():
            os.system(cmd)


if __name__ == "__main__":
    app = SSHManagerApp()
    app.run()
