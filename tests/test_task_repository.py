
import sqlite3
import unittest

from app.database.connection import apply_migrations, get_connection
from app.productivity.models import Project, Task
from app.productivity.project_repository import ProjectRepository
from app.productivity.repository import TaskRepository


class TestTaskRepository(unittest.TestCase):

    def setUp(self):
        self.connection = get_connection(":memory:")
        apply_migrations(self.connection)

        self.repository = TaskRepository(self.connection)
        self.project_repository = ProjectRepository(self.connection)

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

    def test_link_and_filter_tasks_by_project(self):
        project_one = Project(name="Project One")
        project_two = Project(name="Project Two")
        self.project_repository.add(project_one)
        self.project_repository.add(project_two)

        task_one = Task(title="Task A", project_id=project_one.id)
        task_two = Task(title="Task B", project_id=project_two.id)
        task_unassigned = Task(title="Task C")

        self.repository.add(task_one)
        self.repository.add(task_two)
        self.repository.add(task_unassigned)

        project_one_tasks = self.repository.get_by_project(project_one.id)

        self.assertEqual([task.id for task in project_one_tasks], [task_one.id])
        self.assertEqual(project_one_tasks[0].project_id, project_one.id)
        self.assertIsNone(self.repository.get_by_id(task_unassigned.id).project_id)

    def test_task_rejects_nonexistent_project_id(self):
        task = Task(title="Orphan", project_id="nonexistent-project")

        with self.assertRaises(sqlite3.IntegrityError):
            self.repository.add(task)

    def test_deleting_project_sets_task_project_id_to_null(self):
        project = Project(name="Temporary")
        self.project_repository.add(project)

        task = Task(title="Keep this task", project_id=project.id)
        self.repository.add(task)

        self.assertTrue(self.project_repository.delete(project.id))

        reloaded = self.repository.get_by_id(task.id)
        self.assertIsNotNone(reloaded)
        self.assertIsNone(reloaded.project_id)


if __name__ == "__main__":
    unittest.main()
