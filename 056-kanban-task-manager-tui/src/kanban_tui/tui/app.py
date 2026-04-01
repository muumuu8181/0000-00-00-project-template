from pathlib import Path
from typing import Optional

from textual.app import App, ComposeResult
from textual.binding import Binding
from textual.containers import Horizontal
from textual.css.query import NoMatches
from textual.widgets import Footer, Header

from kanban_tui.database import DatabaseManager
from kanban_tui.manager import TaskManager
from kanban_tui.models import Status, Task
from kanban_tui.tui.screens import TaskEditorScreen
from kanban_tui.tui.widgets import KanbanColumn, TaskCard


class KanbanApp(App[None]):
    """A Kanban-style task manager TUI."""

    CSS = """
    KanbanApp {
        layout: vertical;
    }

    #board {
        height: 1fr;
        width: 100%;
    }
    """

    BINDINGS = [
        Binding("q", "quit", "Quit"),
        Binding("a", "add_task", "Add Task"),
        Binding("e, enter", "edit_task", "Edit Task"),
        Binding("d", "delete_task", "Delete"),
        Binding("shift+left, H", "move_left", "Move Left"),
        Binding("shift+right, L", "move_right", "Move Right"),
        Binding("s", "sort_priority", "Sort Priority"),
        Binding("x", "export_json", "Export JSON"),
        Binding("m", "export_md", "Export MD"),
    ]

    def __init__(self, db_path: Optional[str] = None):
        super().__init__()
        self.db_manager = DatabaseManager(db_path)
        self.db_manager.init_db()
        self.manager = TaskManager(self.db_manager)

    def compose(self) -> ComposeResult:
        yield Header()
        with Horizontal(id="board"):
            yield KanbanColumn(Status.TODO, "To Do", id="col-todo")
            yield KanbanColumn(Status.DOING, "Doing", id="col-doing")
            yield KanbanColumn(Status.DONE, "Done", id="col-done")
        yield Footer()

    def on_mount(self) -> None:
        self.refresh_board()

    def refresh_board(self) -> None:
        """Reload all tasks and distribute them to columns."""
        # Clear existing tasks
        for status in Status:
            col_id = f"col-{status.value}"
            column = self.query_one(f"#{col_id}", KanbanColumn)
            # Remove all children except label (first child)
            # Or just recreate them? Removing is better.
            # Textual doesn't have a simple "clear children" except via query
            for child in column.query(TaskCard):
                child.remove()

        # Load tasks
        tasks = self.manager.get_all_tasks()
        # Apply current sort? For now just default or stored sort
        # Let's sort by priority by default (High to Low)
        tasks = self.manager.sort_tasks(tasks, by="priority", reverse=True)

        for task in tasks:
            self._add_task_to_column(task)

    def _add_task_to_column(self, task: Task) -> None:
        col_id = f"col-{task.status.value}"
        column = self.query_one(f"#{col_id}", KanbanColumn)
        column.mount(TaskCard(task))

    def action_add_task(self) -> None:
        def handle_new_task(task_data: Optional[Task]) -> None:
            if task_data:
                self.manager.add_task(
                    title=task_data.title,
                    description=task_data.description,
                    priority=task_data.priority,
                    due_date=task_data.due_date,
                )
                self.refresh_board()
                self.notify("Task added")

        self.push_screen(TaskEditorScreen(), handle_new_task)

    def action_edit_task(self) -> None:
        focused = self.query_one("TaskCard:focus", TaskCard)
        if not focused:
            return

        def handle_edit(updated_task: Optional[Task]) -> None:
            if updated_task:
                # updated_task is a new object with ID of existing one?
                # In screen we created a new object.
                # We need to preserve ID.
                # Actually, in screen we passed the task ID?
                # TaskEditorScreen logic:
                # new_task_data = Task(id=self.task.id, ...) if self.task else ...

                # But wait, Manager.update_task updates by ID.
                # Ensure updated_task has the correct ID.

                # Also status should be preserved unless changed
                # (Screen doesn't edit status, dragging does)
                # But status is in Task model, screen defaults it to existing.

                updated_task.id = focused.task_model.id  # Ensure ID matches
                updated_task.status = (
                    focused.task_model.status
                )  # Preserve status (Screen sets to TODO/existing)

                self.manager.update_task(updated_task)
                self.refresh_board()
                self.notify("Task updated")

        self.push_screen(TaskEditorScreen(focused.task_model), handle_edit)

    def action_delete_task(self) -> None:
        focused = self.query_one("TaskCard:focus", TaskCard)
        if not focused:
            return

        self.manager.delete_task(focused.task_model.id)
        focused.remove()
        self.notify("Task deleted")

    def action_move_left(self) -> None:
        self._move_task(-1)

    def action_move_right(self) -> None:
        self._move_task(1)

    def _move_task(self, direction: int) -> None:
        try:
            focused = self.query_one("TaskCard:focus", TaskCard)
        except NoMatches:
            return  # No task focused

        current_status = focused.task_model.status
        statuses = [Status.TODO, Status.DOING, Status.DONE]
        try:
            current_index = statuses.index(current_status)
        except ValueError:
            return

        new_index = current_index + direction
        if 0 <= new_index < len(statuses):
            new_status = statuses[new_index]
            self.manager.move_task(focused.task_model, new_status)

            # Better: remove from current parent, add to new parent.
            focused.remove()
            new_col_id = f"col-{new_status.value}"
            new_column = self.query_one(f"#{new_col_id}", KanbanColumn)

            # Create new card to ensure clean state
            new_card = TaskCard(focused.task_model)
            new_column.mount(new_card)

            # Schedule focus and scroll
            def focus_new_card() -> None:
                new_card.focus()
                new_card.scroll_visible()

            self.call_after_refresh(focus_new_card)

    def action_sort_priority(self) -> None:
        # Just refresh board, default sort is priority.
        # Maybe toggle sort?
        self.refresh_board()
        self.notify("Sorted by Priority")

    def action_export_json(self) -> None:
        path = Path("kanban_export.json")
        self.manager.export_json(path)
        self.notify(f"Exported to {path}")

    def action_export_md(self) -> None:
        path = Path("kanban_export.md")
        self.manager.export_markdown(path)
        self.notify(f"Exported to {path}")


if __name__ == "__main__":
    app = KanbanApp()
    app.run()
