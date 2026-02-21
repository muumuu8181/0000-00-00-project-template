from datetime import datetime, timedelta

import pytest

from kanban_tui.manager import TaskManager
from kanban_tui.models import Priority, Status


@pytest.fixture
def manager(db_manager):
    return TaskManager(db_manager)


def test_add_move_task(manager):
    task = manager.add_task(title="New Task", priority=Priority.MEDIUM)
    assert task.status == Status.TODO

    manager.move_task(task, Status.DOING)
    fetched = manager.get_task(task.id)
    assert fetched.status == Status.DOING


def test_sort_tasks_priority(manager):
    manager.add_task(title="Low", priority=Priority.LOW)
    manager.add_task(title="High", priority=Priority.HIGH)
    manager.add_task(title="Medium", priority=Priority.MEDIUM)

    tasks = manager.get_all_tasks()
    sorted_tasks = manager.sort_tasks(tasks, by="priority", reverse=True)
    # Priority map: HIGH(3), MEDIUM(2), LOW(1).
    # Default is reverse=True (high first).
    assert sorted_tasks[0].priority == Priority.HIGH
    assert sorted_tasks[1].priority == Priority.MEDIUM
    assert sorted_tasks[2].priority == Priority.LOW


def test_sort_tasks_due_date(manager):
    today = datetime.now()
    yesterday = today - timedelta(days=1)
    tomorrow = today + timedelta(days=1)

    manager.add_task(title="Tomorrow", due_date=tomorrow)
    manager.add_task(title="Yesterday", due_date=yesterday)
    manager.add_task(title="None")

    tasks = manager.get_all_tasks()
    sorted_tasks = manager.sort_tasks(tasks, by="due_date", reverse=False)
    # Expected: Yesterday, Tomorrow, None
    assert sorted_tasks[0].title == "Yesterday"
    assert sorted_tasks[1].title == "Tomorrow"
    assert sorted_tasks[2].title == "None"


def test_export_json(manager, tmp_path):
    manager.add_task(title="Export Task")
    export_path = tmp_path / "export.json"
    manager.export_json(export_path)

    assert export_path.exists()
    import json

    with open(export_path) as f:
        data = json.load(f)
        assert len(data) == 1
        assert data[0]["title"] == "Export Task"


def test_export_markdown(manager, tmp_path):
    manager.add_task(title="MD Task", priority=Priority.HIGH)
    export_path = tmp_path / "export.md"
    manager.export_markdown(export_path)

    assert export_path.exists()
    content = export_path.read_text()
    assert "# Kanban Board Export" in content
    assert "MD Task" in content
    assert "🔴" in content  # High priority icon
