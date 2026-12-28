from pathlib import Path
import tempfile
import unittest

from fastapi.testclient import TestClient

from app.database.connection import get_connection
from app.productivity.models import Project
from app.productivity.project_repository import ProjectRepository
from app.server.app import create_app


class TestTasksAPI(unittest.TestCase):

    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.db_path = Path(self.temp_dir.name) / "test_luti.db"
        self.app = create_app(db_path=self.db_path)
        self.client = TestClient(self.app)

    def tearDown(self):
        self.temp_dir.cleanup()

    def _create_project(self, name="Luti"):
        connection = get_connection(self.db_path)
        try:
            project = Project(name=name)
            ProjectRepository(connection).add(project)
            return project
        finally:
            connection.close()

    def test_create_get_list_and_delete_task(self):
        created = self.client.post(
            "/tasks",
            json={
                "title": "Build tasks API",
                "description": "Expose TaskRepository via FastAPI",
                "priority": "high",
            },
        )
        self.assertEqual(created.status_code, 201)
        data = created.json()
        task_id = data["id"]

        self.assertEqual(data["title"], "Build tasks API")
        self.assertEqual(data["status"], "pending")
        self.assertEqual(data["priority"], "high")
        self.assertIsNone(data["completed_at"])

        fetched = self.client.get(f"/tasks/{task_id}")
        self.assertEqual(fetched.status_code, 200)
        self.assertEqual(fetched.json()["id"], task_id)

        listed = self.client.get("/tasks")
        self.assertEqual(listed.status_code, 200)
        self.assertEqual(len(listed.json()), 1)

        deleted = self.client.delete(f"/tasks/{task_id}")
        self.assertEqual(deleted.status_code, 200)
        self.assertEqual(deleted.json(), {"deleted": task_id})

        self.assertEqual(self.client.get(f"/tasks/{task_id}").status_code, 404)
        self.assertEqual(self.client.delete(f"/tasks/{task_id}").status_code, 404)

    def test_create_rejects_empty_title_and_invalid_project(self):
        blank = self.client.post("/tasks", json={"title": "   "})
        self.assertEqual(blank.status_code, 400)

        bad_project = self.client.post(
            "/tasks",
            json={"title": "Orphan", "project_id": "missing-project"},
        )
        self.assertEqual(bad_project.status_code, 400)

    def test_filter_tasks_by_project_id(self):
        project = self._create_project("Workspace A")

        in_project = self.client.post(
            "/tasks",
            json={"title": "Scoped task", "project_id": project.id},
        ).json()
        self.client.post("/tasks", json={"title": "Global task"})

        filtered = self.client.get(f"/tasks?project_id={project.id}")
        self.assertEqual(filtered.status_code, 200)
        self.assertEqual([item["id"] for item in filtered.json()], [in_project["id"]])

    def test_patch_updates_status_completed_at_and_clears_nullable_fields(self):
        project = self._create_project("Workspace B")
        created = self.client.post(
            "/tasks",
            json={
                "title": "Finish step",
                "due_at": "2026-12-31T18:00:00+00:00",
                "project_id": project.id,
            },
        ).json()
        task_id = created["id"]

        completed = self.client.patch(
            f"/tasks/{task_id}",
            json={"status": "completed"},
        )
        self.assertEqual(completed.status_code, 200)
        self.assertEqual(completed.json()["status"], "completed")
        self.assertIsNotNone(completed.json()["completed_at"])

        reopened = self.client.patch(
            f"/tasks/{task_id}",
            json={"status": "pending", "due_at": None, "project_id": None},
        )
        self.assertEqual(reopened.status_code, 200)
        self.assertEqual(reopened.json()["status"], "pending")
        self.assertIsNone(reopened.json()["completed_at"])
        self.assertIsNone(reopened.json()["due_at"])
        self.assertIsNone(reopened.json()["project_id"])

    def test_patch_validation_and_missing_task(self):
        self.assertEqual(
            self.client.patch("/tasks/missing-id", json={"title": "Nope"}).status_code,
            404,
        )

        task_id = self.client.post("/tasks", json={"title": "Valid"}).json()["id"]

        blank_title = self.client.patch(f"/tasks/{task_id}", json={"title": "   "})
        self.assertEqual(blank_title.status_code, 400)

        bad_project = self.client.patch(
            f"/tasks/{task_id}",
            json={"project_id": "missing-project"},
        )
        self.assertEqual(bad_project.status_code, 400)


if __name__ == "__main__":
    unittest.main()
