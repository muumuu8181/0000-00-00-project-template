from kanban_tui.models import Priority, Status, Task


def test_add_task(db_manager):
    task = Task(title="Test Task", priority=Priority.HIGH)
    db_manager.add_task(task)

    fetched = db_manager.get_task(task.id)
    assert fetched is not None
    assert fetched.title == "Test Task"
    assert fetched.priority == Priority.HIGH
    assert fetched.status == Status.TODO


def test_get_all_tasks(db_manager):
    db_manager.add_task(Task(title="Task 1"))
    db_manager.add_task(Task(title="Task 2"))

    tasks = db_manager.get_all_tasks()
    assert len(tasks) == 2


def test_update_task(db_manager):
    task = Task(title="Original")
    db_manager.add_task(task)

    task.title = "Updated"
    task.status = Status.DOING
    db_manager.update_task(task)

    fetched = db_manager.get_task(task.id)
    assert fetched.title == "Updated"
    assert fetched.status == Status.DOING


def test_delete_task(db_manager):
    task = Task(title="To Delete")
    db_manager.add_task(task)

    db_manager.delete_task(task.id)
    assert db_manager.get_task(task.id) is None
