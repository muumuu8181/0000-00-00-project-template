import pytest

from kanban_tui.models import Status
from kanban_tui.tui.app import KanbanApp
from kanban_tui.tui.screens import TaskEditorScreen


@pytest.mark.asyncio
async def test_app_startup(tmp_path):
    db_path = str(tmp_path / "test.db")
    app = KanbanApp(db_path=db_path)

    # Add a task via manager before running
    app.manager.add_task(title="Startup Task")

    async with app.run_test() as pilot:
        # Check if task is present
        assert "Startup Task" in pilot.app.query_one("TaskCard").task_model.title

        # Check columns
        assert pilot.app.query_one("#col-todo")
        assert pilot.app.query_one("#col-doing")
        assert pilot.app.query_one("#col-done")


@pytest.mark.asyncio
async def test_move_task(tmp_path):
    db_path = str(tmp_path / "test_move.db")
    app = KanbanApp(db_path=db_path)
    task = app.manager.add_task(title="Move Me", status=Status.TODO)

    async with app.run_test() as pilot:
        # Wait for mount
        await pilot.pause()

        # Focus the card
        card = pilot.app.query_one("TaskCard")
        card.focus()

        # Trigger move right action
        await pilot.press("shift+right")
        await pilot.pause()

        # Check if task moved to Doing
        # We check the model status
        updated_task = app.manager.get_task(task.id)
        assert updated_task.status == Status.DOING

        # Check if card is in Doing column
        doing_col = pilot.app.query_one("#col-doing")
        cards = doing_col.query("TaskCard")
        titles = [c.task_model.title for c in cards]
        assert "Move Me" in titles


@pytest.mark.asyncio
async def test_add_task_dialog(tmp_path):
    db_path = str(tmp_path / "test_add.db")
    app = KanbanApp(db_path=db_path)

    async with app.run_test() as pilot:
        # Open add dialog
        await pilot.press("a")
        await pilot.pause()

        # Check if dialog is open
        assert isinstance(pilot.app.screen, TaskEditorScreen)

        # Fill input
        await pilot.click("#title")
        await pilot.press("T", "e", "s", "t", " ", "T", "a", "s", "k")

        # Click save
        await pilot.click("#save")
        await pilot.pause()

        # Verify task added
        tasks = app.manager.get_all_tasks()
        assert len(tasks) == 1
        assert tasks[0].title == "Test Task"
