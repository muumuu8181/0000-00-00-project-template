from typing import Any
from textual.widgets import TextArea, Static
from textual.binding import Binding
from rich.markdown import Markdown
from .markdown_utils import parse_frontmatter, to_html

class Editor(TextArea):
    BINDINGS = [
        Binding("escape", "enter_normal_mode", "Normal Mode", show=True, priority=True),
        Binding("i", "vim_insert_mode", "Insert Mode", show=True),
        Binding("h", "vim_h", "Left", show=False),
        Binding("j", "vim_j", "Down", show=False),
        Binding("k", "vim_k", "Up", show=False),
        Binding("l", "vim_l", "Right", show=False),
        Binding("u", "vim_undo", "Undo", show=False),
        Binding("colon", "vim_colon", "Command", show=False),
    ]

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.vim_mode = "normal"

    def on_mount(self) -> None:
        self.border_title = "Normal Mode"
        self.read_only = True

    def action_enter_normal_mode(self) -> None:
        self.vim_mode = "normal"
        self.border_title = "Normal Mode"
        self.read_only = True

    def action_vim_insert_mode(self) -> None:
        if self.vim_mode == "normal":
            self.vim_mode = "insert"
            self.border_title = "Insert Mode"
            self.read_only = False
        else:
            self.insert("i")

    def action_vim_h(self) -> None:
        if self.vim_mode == "normal":
            self.action_cursor_left()
        else:
            self.insert("h")

    def action_vim_j(self) -> None:
        if self.vim_mode == "normal":
            self.action_cursor_down()
        else:
            self.insert("j")

    def action_vim_k(self) -> None:
        if self.vim_mode == "normal":
            self.action_cursor_up()
        else:
            self.insert("k")

    def action_vim_l(self) -> None:
        if self.vim_mode == "normal":
            self.action_cursor_right()
        else:
            self.insert("l")

    def action_vim_undo(self) -> None:
        if self.vim_mode == "normal":
            if hasattr(self, 'undo'):
                self.undo()
        else:
            self.insert("u")

    def action_vim_colon(self) -> None:
        if self.vim_mode == "normal":
            if hasattr(self.app, "show_command_input"):
                getattr(self.app, "show_command_input")(":")
        else:
            self.insert(":")

class Preview(Static):
    def update_content(self, text: str) -> None:
        frontmatter, body = parse_frontmatter(text)
        try:
            _ = to_html(body)
        except Exception:
            pass
        self.update(Markdown(body))
