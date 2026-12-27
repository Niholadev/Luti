
import unittest

from app.productivity.models import (
    Task,
    TaskStatus,
    TaskPriority,
)

class TestTaskModel(unittest.TestCase):

    def test_create_task(self):
        task = Task(title="Complete Python assignment")

        self.assertEqual(
            task.title,
            "Complete Python assignment"
        )

        self.assertEqual(task.status, TaskStatus.PENDING)
        self.assertEqual(task.priority, TaskPriority.NORMAL)

    def test_task_has_unique_id(self):
        task_one = Task(title="Task one")
        task_two = Task(title="Task two")

        self.assertNotEqual(task_one.id, task_two.id)

    def test_empty_title_is_rejected(self):
        with self.assertRaises(ValueError):
            Task(title="   ")

    def test_task_has_no_deadline_by_default(self):
        task = Task(title="Study Python")

        self.assertIsNone(task.due_at)
        self.assertIsNone(task.completed_at)

if __name__ == "__main__":
    unittest.main()