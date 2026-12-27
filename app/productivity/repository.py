
from datetime import datetime, timezone

from app.productivity.models import Task, TaskStatus, TaskPriority


class TaskRepository:

    def __init__(self, connection):
        self.connection = connection

    def add(self, task):
        self.connection.execute(
            """
            INSERT INTO tasks (
                id,
                title,
                description,
                status,
                priority,
                due_at,
                project_id,
                created_at,
                updated_at,
                completed_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                task.id,
                task.title,
                task.description,
                task.status.value,
                task.priority.value,
                task.due_at.isoformat() if task.due_at else None,
                task.project_id,
                task.created_at.isoformat(),
                task.updated_at.isoformat(),
                task.completed_at.isoformat() if task.completed_at else None,
            )
        )

        self.connection.commit()

    def get_by_id(self, task_id):
        result = self.connection.execute(
            """
            SELECT * FROM tasks
            WHERE id = ?
            """,
            (task_id,)
        ).fetchone()

        return self._row_to_task(result)

    def _row_to_task(self, row):
        if row is None:
            return None

        return Task(
            id=row["id"],
            title=row["title"],
            description=row["description"],
            status=TaskStatus(row["status"]),
            priority=TaskPriority(row["priority"]),
            due_at=datetime.fromisoformat(row["due_at"])
            if row["due_at"] else None,
            project_id=row["project_id"],
            created_at=datetime.fromisoformat(row["created_at"]),
            updated_at=datetime.fromisoformat(row["updated_at"]),
            completed_at=datetime.fromisoformat(row["completed_at"])
            if row["completed_at"] else None,
        )

    def get_all(self):
        results = self.connection.execute(
            """
            SELECT * FROM tasks
            ORDER BY created_at DESC
            """
        ).fetchall()

        return [self._row_to_task(row) for row in results]

    def get_by_project(self, project_id):
        results = self.connection.execute(
            """
            SELECT * FROM tasks
            WHERE project_id = ?
            ORDER BY created_at DESC
            """,
            (project_id,)
        ).fetchall()

        return [self._row_to_task(row) for row in results]

    def update(self, task):
        task.updated_at = datetime.now(timezone.utc)

        result = self.connection.execute(
            """
            UPDATE tasks
            SET
                title = ?,
                description = ?,
                status = ?,
                priority = ?,
                due_at = ?,
                project_id = ?,
                updated_at = ?,
                completed_at = ?
            WHERE id = ?
            """,
            (
                task.title,
                task.description,
                task.status.value,
                task.priority.value,
                task.due_at.isoformat() if task.due_at else None,
                task.project_id,
                task.updated_at.isoformat(),
                task.completed_at.isoformat() if task.completed_at else None,
                task.id,
            )
        )

        self.connection.commit()

        return result.rowcount > 0

    def delete(self, task_id):
        result = self.connection.execute(
            """
            DELETE FROM tasks
            WHERE id = ?
            """,
            (task_id,)
        )

        self.connection.commit()

        return result.rowcount > 0
