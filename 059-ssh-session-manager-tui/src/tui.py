from textual.app import App
from .storage import ProfileStore
from .ssh import SSHManager
from .screens import HostListScreen

class SSHSessionManagerApp(App):
    CSS = """
    Screen {
        layout: vertical;
    }
    """

    BINDINGS = [
        ("q", "quit", "Quit"),
    ]

    def __init__(self, store: ProfileStore, ssh_manager: SSHManager):
        super().__init__()
        self.store = store
        self.ssh_manager = ssh_manager

    def on_mount(self) -> None:
        self.push_screen(HostListScreen(self.store, self.ssh_manager))

    def on_quit(self) -> None:
        self.exit()
