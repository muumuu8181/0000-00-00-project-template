import json
from datetime import datetime
from pathlib import Path
from typing import Dict, List, Optional

from .database import DatabaseManager
from .models import Priority, Status, Task


class TaskManager:
    def __init__(self, db_manager: DatabaseManager):
        self.db = db_manager

    def add_task(
        self,
        title: str,
        description: str = "",
        priority: Priority = Priority.MEDIUM,
        due_date: Optional[datetime] = None,
        status: Status = Status.TODO,
    ) -> Task:
        task = Task(
            title=title,
            description=description,
            priority=priority,
            due_date=due_date,
            status=status,
        )
        self.db.add_task(task)
        return task

    def update_task(self, task: Task) -> None:
        self.db.update_task(task)

    def delete_task(self, task_id: str) -> None:
        self.db.delete_task(task_id)

    def get_task(self, task_id: str) -> Optional[Task]:
        return self.db.get_task(task_id)

    def get_all_tasks(self) -> List[Task]:
        return self.db.get_all_tasks()

    def move_task(self, task: Task, new_status: Status) -> None:
        task.status = new_status
        self.update_task(task)

    def get_tasks_by_status(self) -> Dict[Status, List[Task]]:
        tasks = self.get_all_tasks()
        grouped: Dict[Status, List[Task]] = {status: [] for status in Status}
        for task in tasks:
            grouped[task.status].append(task)
        return grouped

    def sort_tasks(
        self, tasks: List[Task], by: str = "priority", reverse: bool = False
    ) -> List[Task]:
        if by == "priority":
            # High -> Low -> Medium is not straight forward with string sort.
            # We need a map.
            priority_map = {Priority.HIGH: 3, Priority.MEDIUM: 2, Priority.LOW: 1}
            return sorted(
                tasks,
                key=lambda t: priority_map[t.priority],
                reverse=reverse,
            )
        elif by == "due_date":
            # Handle None due_date (put at end if ascending)
            return sorted(
                tasks,
                key=lambda t: (t.due_date is None, t.due_date),
                reverse=reverse,
            )
        return tasks

    def export_json(self, path: Path) -> None:
        tasks = self.get_all_tasks()
        data = [task.model_dump(mode="json") for task in tasks]
        with open(path, "w") as f:
            json.dump(data, f, indent=2)

    def export_markdown(self, path: Path) -> None:
        tasks_by_status = self.get_tasks_by_status()
        with open(path, "w") as f:
            f.write("# Kanban Board Export\n\n")
            f.write(f"Exported on: {datetime.now().strftime('%Y-%m-%d %H:%M')}\n\n")

            for status in Status:
                f.write(f"## {status.value.upper()}\n\n")
                tasks = tasks_by_status[status]
                if not tasks:
                    f.write("_No tasks_\n\n")
                    continue

                for task in tasks:
                    priority_icon = {
                        Priority.HIGH: "🔴",
                        Priority.MEDIUM: "🟡",
                        Priority.LOW: "🟢",
                    }.get(task.priority, "⚪")

                    due_str = (
                        f" (Due: {task.due_date.strftime('%Y-%m-%d')})"
                        if task.due_date
                        else ""
                    )
                    f.write(f"- {priority_icon} **{task.title}**{due_str}\n")
                    if task.description:
                        f.write(f"  > {task.description}\n")
                    f.write("\n")
