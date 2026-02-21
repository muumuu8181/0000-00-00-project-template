from textual.widgets import Static, DataTable
from textual.app import ComposeResult
from rich.text import Text
from rich.syntax import Syntax


class DiffViewer(Static):
    """
    A widget to display diffs.
    Uses a DataTable for side-by-side view.
    """

    def compose(self) -> ComposeResult:
        # zebra_stripes=False to avoid conflicting with diff colors
        yield DataTable(id="diff_table", zebra_stripes=False)

    def on_mount(self) -> None:
        table = self.query_one(DataTable)
        table.cursor_type = "row"
        # Columns: Left No, Left Content, Right No, Right Content
        table.add_columns("L", "Content", "R", "Content")

    def update_diff(
        self, left_content: str, right_content: str, diff_rows: list, filename: str = ""
    ) -> None:
        table = self.query_one(DataTable)
        table.clear()

        # Guess lexer from filename
        lexer = Syntax.guess_lexer(filename, code=right_content) if filename else "text"

        for row in diff_rows:
            l_no_val = row["left_no"]
            r_no_val = row["right_no"]

            l_text_val = row["left_text"]
            r_text_val = row["right_text"]

            # Prepare Renderables
            l_no = Text(str(l_no_val) if l_no_val else "", style="dim")
            r_no = Text(str(r_no_val) if r_no_val else "", style="dim")

            # Syntax highlighting
            # Note: passing single lines to Syntax might lose context but works for basic highlighting
            l_code = (
                Syntax(l_text_val, lexer, theme="monokai", word_wrap=False)
                if l_text_val is not None
                else Text("")
            )
            r_code = (
                Syntax(r_text_val, lexer, theme="monokai", word_wrap=False)
                if r_text_val is not None
                else Text("")
            )

            # Apply Diff indicators to Line Numbers (Background/Foreground)
            if l_text_val is not None and r_text_val is None:
                # Deleted
                l_no.stylize("bold red on #3f0000")
                l_code = Text(
                    l_text_val, style="red"
                )  # Fallback to colored text without syntax for deleted to show it's gone?

            elif l_text_val is None and r_text_val is not None:
                # Inserted
                r_no.stylize("bold green on #003f00")
                # Optionally background for code?
                # r_code match syntax?

            elif l_text_val != r_text_val:
                # Modified
                l_no.stylize("bold yellow")
                r_no.stylize("bold yellow")

            table.add_row(l_no, l_code, r_no, r_code)
