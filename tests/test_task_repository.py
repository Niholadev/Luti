
import unittest
import sqlite3

from app.productivity.models import Task
from app.productivity.repository import TaskRepository


class TestTaskRepository(unittest.TestCase):

    def setUp(self):
        self.connection = sqlite3.connect(":memory:")
        self.connection.row_factory = sqlite3.Row

        self.connection.execute("""
            CREATE TABLE tasks (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                description TEXT NOT NULL DEFAULT '',
                status TEXT NOT NULL,
                priority TEXT NOT NULL,
                due_at TEXT,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                completed_at TEXT
            )
        """)

        self.repository = TaskRepository(self.connection)

    def tearDown(self):
        self.connection.close()

    def test_add_task(self):
        task = Task(title="Learn SQLite")

        self.repository.add(task)

        result = self.connection.execute(
            "SELECT * FROM tasks WHERE id = ?",
            (task.id,)
        ).fetchone()

        self.assertIsNotNone(result)
        self.assertEqual(result["title"], "Learn SQLite")
        self.assertEqual(result["status"], "pending")

    def test_get_task_by_id(self):
        task = Task(title="Learn Python")
        self.repository.add(task)

        result = self.repository.get_by_id(task.id)

        self.assertIsInstance(result, Task)
        self.assertEqual(result.id, task.id)
        self.assertEqual(result.title, "Learn Python")
        self.assertEqual(result.status, task.status)

    def test_get_nonexistent_task(self):
        result = self.repository.get_by_id("nonexistent-id")

        self.assertIsNone(result)

    def test_get_all_tasks(self):
        task_one = Task(title="Learn Python")
        task_two = Task(title="Study SQLite")

        self.repository.add(task_one)
        self.repository.add(task_two)

        results = self.repository.get_all()

        self.assertEqual(len(results), 2)
        self.assertTrue(
            all(isinstance(task, Task) for task in results)
        )

    def test_update_task(self):
        task = Task(title="Learn Python")
        self.repository.add(task)

        task.title = "Master Python"

        result = self.repository.update(task)
        updated_task = self.repository.get_by_id(task.id)

        self.assertTrue(result)
        self.assertEqual(updated_task.title, "Master Python")

    def test_update_nonexistent_task(self):
        task = Task(title="Unknown task")

        result = self.repository.update(task)

        self.assertFalse(result)

    def test_delete_task(self):
        task = Task(title="Learn SQLite")
        self.repository.add(task)

        result = self.repository.delete(task.id)

        self.assertTrue(result)
        self.assertIsNone(self.repository.get_by_id(task.id))

    def test_delete_nonexistent_task(self):
        result = self.repository.delete("nonexistent-id")

        self.assertFalse(result)


if __name__ == "__main__":
    unittest.main()
