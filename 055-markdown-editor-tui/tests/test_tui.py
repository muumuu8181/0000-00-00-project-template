import pytest
from src.tui import MarkdownEditorApp
from src.widgets import Editor, Preview

@pytest.mark.asyncio
async def test_app_initialization():
    app = MarkdownEditorApp()
    async with app.run_test():
        assert app.query_one(Editor)
        assert app.query_one(Preview)
        assert app.query_one("#sidebar")
        assert app.query_one("#command_input")

@pytest.mark.asyncio
async def test_editor_vim_mode_switch():
    app = MarkdownEditorApp()
    async with app.run_test() as pilot:
        editor = app.query_one(Editor)
        editor.focus()
        assert editor.vim_mode == "normal"
        assert editor.read_only is True

        await pilot.press("i")
        await pilot.pause()
        assert editor.vim_mode == "insert"
        assert editor.read_only is False

        await pilot.press("escape")
        await pilot.pause()
        assert editor.vim_mode == "normal"
        assert editor.read_only is True

@pytest.mark.asyncio
async def test_editor_navigation_normal():
    app = MarkdownEditorApp()
    async with app.run_test() as pilot:
        editor = app.query_one(Editor)
        editor.focus()
        editor.text = "Line 1\nLine 2"
        editor.move_cursor((0, 0)) # Top left

        # Press 'j' to move down
        await pilot.press("j")
        await pilot.pause()
        # Assert cursor moved down (row 1)
        assert editor.cursor_location[0] == 1

        # Press 'k' to move up
        await pilot.press("k")
        await pilot.pause()
        assert editor.cursor_location[0] == 0

@pytest.mark.asyncio
async def test_preview_updates_on_edit():
    app = MarkdownEditorApp()
    async with app.run_test() as pilot:
        editor = app.query_one(Editor)
        preview = app.query_one(Preview)

        # Set text, which should trigger `on_text_area_changed` -> `update_content`
        editor.text = "# Title"
        await pilot.pause()

        rendered = preview.render()
        # Check that it contains Markdown object in its repr
        assert "Markdown" in repr(rendered)
