from datetime import datetime
from typing import Any

from rich.console import RenderableType
from rich.panel import Panel
from rich.text import Text
from textual.app import ComposeResult
from textual.containers import VerticalScroll
from textual.widgets import Label, Static

from kanban_tui.models import Priority, Status, Task


class TaskCard(Static):
    """A widget to display a task."""

    DEFAULT_CSS = """
    TaskCard {
        width: 100%;
        height: auto;
        margin: 1;
        padding: 1;
        background: $surface;
        border: solid $primary;
    }
    TaskCard:focus {
        border: double $accent;
    }
    TaskCard.priority-high {
        border-left: thick $error;
    }
    TaskCard.priority-medium {
        border-left: thick $warning;
    }
    TaskCard.priority-low {
        border-left: thick $success;
    }
    TaskCard.overdue {
        border: thick $error;
        background: $error 10%;
    }
    """

    def __init__(self, task: Task, **kwargs: Any):
        super().__init__(**kwargs)
        self.task_model = task
        self.can_focus = True
        self._update_classes()

    def _update_classes(self) -> None:
        self.remove_class("priority-high", "priority-medium", "priority-low", "overdue")
        if self.task_model.priority == Priority.HIGH:
            self.add_class("priority-high")
        elif self.task_model.priority == Priority.MEDIUM:
            self.add_class("priority-medium")
        elif self.task_model.priority == Priority.LOW:
            self.add_class("priority-low")

        if (
            self.task_model.due_date
            and self.task_model.due_date < datetime.now()
            and self.task_model.status != Status.DONE
        ):
            self.add_class("overdue")

    def render(self) -> RenderableType:
        """Render the task card using Rich."""
        title = Text(self.task_model.title, style="bold")

        details = []
        if self.task_model.due_date:
            icon = "📅"
            if (
                self.task_model.due_date < datetime.now()
                and self.task_model.status != Status.DONE
            ):
                icon = "⚠️"
            details.append(f"{icon} {self.task_model.due_date.strftime('%Y-%m-%d')}")

        content = Text("\n").join([title, Text(" ".join(details), style="italic")])
        if self.task_model.description:
            content.append("\n" + self.task_model.description)

        return Panel(
            content, title=f"[{self.task_model.priority.value.upper()}]", expand=True
        )

    def update_task(self, task: Task) -> None:
        self.task_model = task
        self._update_classes()
        self.refresh()


class KanbanColumn(VerticalScroll):
    """A column in the Kanban board."""

    DEFAULT_CSS = """
    KanbanColumn {
        width: 1fr;
        height: 100%;
        border: solid $primary;
        margin: 1;
        padding: 1;
    }
    KanbanColumn > Label {
        text-align: center;
        width: 100%;
        background: $primary;
        color: $text;
        padding: 1;
        text-style: bold;
    }
    """

    def __init__(self, status: Status, title: str, **kwargs: Any):
        super().__init__(**kwargs)
        self.status = status
        self.column_title = title

    def compose(self) -> ComposeResult:
        yield Label(self.column_title)
        # TaskCards will be added dynamically
