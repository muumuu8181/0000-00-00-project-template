from typing import Any
from textual.app import App, ComposeResult
from textual.widgets import DirectoryTree, Header, Footer, TextArea, Input
from textual.containers import Horizontal, VerticalScroll
from pathlib import Path
from .widgets import Editor, Preview
from .file_manager import FileManager

class MarkdownEditorApp(App):
    """A minimal Markdown editor TUI."""
    CSS = """
    Screen { layout: vertical; }
    #sidebar { width: 20%; dock: left; border-right: solid green; height: 100%; }
    #editor-container { width: 40%; border-right: solid blue; height: 100%; }
    #preview-container { width: 40%; height: 100%; }
    #command_input { dock: bottom; display: none; }
    #command_input.visible { display: block; }
    """
    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.current_path: Path | None = None

    def compose(self) -> ComposeResult:
        yield Header()
        with Horizontal():
            yield DirectoryTree("./", id="sidebar")
            yield VerticalScroll(Editor(id="editor"), id="editor-container")
            yield VerticalScroll(Preview(id="preview"), id="preview-container")
        yield Input(placeholder=":", id="command_input")
        yield Footer()

    def show_command_input(self, initial: str = ":") -> None:
        inp = self.query_one("#command_input", Input)
        inp.value = initial
        inp.remove_class("hidden")
        inp.add_class("visible")
        inp.focus()

    def on_directory_tree_file_selected(self, event: DirectoryTree.FileSelected) -> None:
        self.current_path = event.path
        try:
            content = FileManager.load_file(self.current_path)
            editor = self.query_one(Editor)
            editor.text = content
            self.query_one(Preview).update_content(content)
            self.notify(f"Loaded {self.current_path}")
        except Exception as e:
            self.notify(f"Error loading file: {e}", severity="error")

    def on_input_submitted(self, event: Input.Submitted) -> None:
        cmd = event.value
        inp = self.query_one("#command_input", Input)
        inp.remove_class("visible")

        editor = self.query_one(Editor)
        editor.focus()

        if cmd == ":w":
            if self.current_path:
                try:
                    FileManager.save_file(self.current_path, editor.text)
                    self.notify(f"Saved {self.current_path}")
                except Exception as e:
                    self.notify(f"Error saving file: {e}", severity="error")
            else:
                self.notify("No file selected to save!", severity="warning")
        elif cmd == ":q":
            self.exit()
        else:
            if cmd: # ignore empty submit
                self.notify(f"Unknown command: {cmd}", severity="error")

    def on_text_area_changed(self, event: TextArea.Changed) -> None:
        self.query_one(Preview).update_content(event.text_area.text)
