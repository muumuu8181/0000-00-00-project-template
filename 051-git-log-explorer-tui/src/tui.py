from textual.app import App, ComposeResult
from textual.widgets import (
    Header,
    Footer,
    DataTable,
    Static,
    Input,
    Button,
    Label,
    ListItem,
    ListView,
)
from textual.containers import Container, Vertical
from textual.screen import ModalScreen
from textual.binding import Binding
from textual import on, work

from .git_service import GitService, CommitData


class CommitList(DataTable):
    pass


class CommitDetail(Static):
    pass


class BranchSelectScreen(ModalScreen[str]):
    def __init__(self, branches: list[str], current_branch: str):
        super().__init__()
        self.branches = branches
        self.current_branch = current_branch

    def compose(self) -> ComposeResult:
        yield Vertical(
            Label("Select Branch", id="branch-title"),
            ListView(
                *[ListItem(Label(b), name=b) for b in self.branches], id="branch-list"
            ),
            Button("Cancel", variant="error", id="cancel-btn"),
            id="branch-dialog",
        )

    @on(ListView.Selected)
    def on_branch_selected(self, event: ListView.Selected):
        if event.item:
            # ListView.Selected.item is the ListItem
            # We need to get the name from it
            branch_name = event.item.name
            self.dismiss(branch_name)

    @on(Button.Pressed, "#cancel-btn")
    def cancel(self):
        self.dismiss(None)


class GitExplorerApp(App):
    CSS = """
    Screen {
        layout: vertical;
    }

    #main-container {
        layout: horizontal;
        height: 1fr;
    }

    #left-pane {
        width: 50%;
        height: 100%;
        border-right: solid green;
    }

    #right-pane {
        width: 50%;
        height: 100%;
        overflow-y: scroll;
    }

    CommitDetail {
        padding: 1;
    }

    #branch-dialog {
        padding: 2;
        background: $surface;
        border: solid $primary;
        width: 60;
        height: auto;
        margin: 10;
        align: center middle;
    }

    #search-input {
        dock: bottom;
        display: none;
    }
    """

    BINDINGS = [
        Binding("q", "quit", "Quit"),
        Binding("b", "checkout_branch", "Checkout Branch"),
        Binding("c", "cherry_pick", "Cherry Pick"),
        Binding("/", "toggle_search", "Search"),
        Binding("r", "refresh_commits", "Refresh"),
    ]

    def __init__(self, git_service: GitService):
        super().__init__()
        self.git_service = git_service
        self.commits: list[CommitData] = []

    def compose(self) -> ComposeResult:
        yield Header()
        yield Container(
            Vertical(DataTable(id="commit-table", cursor_type="row"), id="left-pane"),
            Vertical(CommitDetail(id="commit-detail"), id="right-pane"),
            id="main-container",
        )
        yield Input(placeholder="Search commits...", id="search-input")
        yield Footer()

    def on_mount(self):
        table = self.query_one("#commit-table", DataTable)
        table.add_columns("Hash", "Author", "Date", "Message")
        self.load_commits()

    @work(exclusive=True)
    async def load_commits(self, query: str = ""):
        if query:
            res = self.git_service.search_commits(query)
        else:
            res = self.git_service.get_commits()

        if res.success and res.data:
            self.commits = res.data
            table = self.query_one("#commit-table", DataTable)
            table.clear()
            for commit in self.commits:
                table.add_row(
                    commit.hexsha[:7],
                    commit.author,
                    commit.date,
                    commit.summary,
                    key=commit.hexsha,
                )
        elif not res.success:
            self.notify(f"Error loading commits: {res.error}", severity="error")

    @on(DataTable.RowSelected)
    def on_commit_selected(self, event: DataTable.RowSelected):
        hexsha = event.row_key.value
        if hexsha:
            self.show_commit_detail(hexsha)

    @work
    async def show_commit_detail(self, hexsha: str):
        res = self.git_service.get_commit_details(hexsha)
        detail_view = self.query_one("#commit-detail", CommitDetail)
        if res.success and res.data is not None:
            # Using Rich syntax highlighting via update
            from rich.syntax import Syntax

            # We assume the diff is mostly git diff output, so 'diff' lexer is good
            # But the detail string has header info too.
            # Ideally we'd parse it or just treat it as text.
            # Let's try to highlight it as a diff.
            syntax = Syntax(res.data, "diff", theme="monokai", line_numbers=True)
            detail_view.update(syntax)
        else:
            detail_view.update(f"Error: {res.error}")

    def action_checkout_branch(self):
        res = self.git_service.get_branches()
        if res.success and res.data is not None:
            # For simplicity, we don't know the current branch easily without another call
            # Let's just list them.
            self.push_screen(
                BranchSelectScreen(res.data, ""), self.handle_branch_checkout
            )
        else:
            self.notify(f"Error getting branches: {res.error}", severity="error")

    def handle_branch_checkout(self, branch_name: str | None):
        if branch_name:
            res = self.git_service.checkout_branch(branch_name)
            if res.success:
                self.notify(f"Checked out {branch_name}")
                self.load_commits()  # Reload commits
            else:
                self.notify(
                    f"Failed to checkout {branch_name}: {res.error}", severity="error"
                )

    def action_cherry_pick(self):
        table = self.query_one("#commit-table", DataTable)
        try:
            row_key = table.coordinate_to_cell_key(table.cursor_coordinate).row_key
            hexsha = row_key.value

            # TODO: Add confirmation dialog
            res = self.git_service.cherry_pick(hexsha)
            if res.success:
                self.notify(f"Cherry-picked {hexsha[:7]}")
                self.load_commits()
            else:
                self.notify(f"Cherry-pick failed: {res.error}", severity="error")

        except Exception:
            self.notify("No commit selected", severity="warning")

    def action_toggle_search(self):
        search_input = self.query_one("#search-input", Input)
        if search_input.display:
            search_input.display = False
            self.set_focus(self.query_one("#commit-table"))
        else:
            search_input.display = True
            search_input.focus()

    @on(Input.Submitted, "#search-input")
    def on_search_submitted(self, event: Input.Submitted):
        query = event.value
        self.load_commits(query)
        # Keep input open or close it? Let's keep it open to verify result, user can close with / or Esc (if mapped)
        # But 'Esc' isn't mapped by default to close input in my bindings.
        # Let's close it for cleaner UI.
        event.input.display = False
        self.set_focus(self.query_one("#commit-table"))

    def action_refresh_commits(self):
        self.load_commits()
