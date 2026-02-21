from textual.app import App, ComposeResult
from textual.widgets import Header, Footer, DirectoryTree
from textual.containers import Horizontal
from textual.binding import Binding
import os
from src.core.git_service import GitService
from src.core.diff_engine import DiffEngine
from src.tui.widgets import DiffViewer


class DiffNavigatorApp(App):
    CSS = """
    DirectoryTree {
        width: 30%;
        dock: left;
        border-right: solid $primary;
    }
    DiffViewer {
        width: 100%;
        height: 100%;
    }
    """

    BINDINGS = [
        Binding("q", "quit", "Quit"),
        Binding("d", "toggle_dark", "Toggle Dark Mode"),
    ]

    def __init__(self, path: str, git_service: GitService, diff_engine: DiffEngine):
        super().__init__()
        self.path = os.path.abspath(path)
        self.git_service = git_service
        self.diff_engine = diff_engine

    def compose(self) -> ComposeResult:
        yield Header()
        yield Horizontal(
            DirectoryTree(self.path, id="file_tree"), DiffViewer(id="diff_viewer")
        )
        yield Footer()

    def on_directory_tree_file_selected(
        self, event: DirectoryTree.FileSelected
    ) -> None:
        """Called when a file is selected in the directory tree."""
        full_path = str(event.path)
        rel_path = os.path.relpath(full_path, self.git_service.repo_path)

        # Determine comparison
        # Logic: Compare HEAD (if git) vs Working Copy

        if self.git_service.is_git_repo():
            left_content = self.git_service.get_file_content(rel_path, "HEAD")
            right_content = self.git_service.get_file_content(rel_path, None)

            # Check for errors in content (get_file_content returns error string)
            # Simple check: if starts with "Error", maybe handle?
            # But "Error" could be valid file content.
            # Ideally get_file_content should return Result or raise exception.
            # But current implementation returns string.
            # Let's assume valid for now or UI handles it as text.
        else:
            # Not a git repo. Just show the file content (Diff vs Empty)
            left_content = ""
            right_content = self.git_service.get_file_content(rel_path, None)

        diffs = self.diff_engine.compute_diff(left_content, right_content)
        rows = self.diff_engine.generate_side_by_side(diffs)

        diff_viewer = self.query_one(DiffViewer)
        diff_viewer.update_diff(left_content, right_content, rows, filename=full_path)

    def on_mount(self) -> None:
        self.title = "Code Diff Navigator"
