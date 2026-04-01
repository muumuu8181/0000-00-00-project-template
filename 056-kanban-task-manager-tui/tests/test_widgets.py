from datetime import datetime, timedelta

import pytest
from textual.app import App, ComposeResult

from kanban_tui.models import Priority, Status, Task
from kanban_tui.tui.widgets import TaskCard


@pytest.mark.asyncio
async def test_task_card_render():
    task = Task(title="Test Task", priority=Priority.HIGH)

    class TestApp(App):
        def compose(self) -> ComposeResult:
            yield TaskCard(task)

    app = TestApp()
    async with app.run_test() as pilot:
        card = pilot.app.query_one(TaskCard)
        assert card.task_model.title == "Test Task"
        assert card.task_model.priority == Priority.HIGH
        # Check if priority class is added
        assert "priority-high" in card.classes


@pytest.mark.asyncio
async def test_task_card_overdue():
    yesterday = datetime.now() - timedelta(days=1)
    task = Task(title="Overdue", due_date=yesterday, status=Status.TODO)

    class TestApp(App):
        def compose(self) -> ComposeResult:
            yield TaskCard(task)

    app = TestApp()
    async with app.run_test() as pilot:
        card = pilot.app.query_one(TaskCard)
        assert "overdue" in card.classes
