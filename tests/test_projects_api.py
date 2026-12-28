from pathlib import Path
import tempfile
import unittest

from fastapi.testclient import TestClient

from app.server.app import create_app


class TestProjectsAPI(unittest.TestCase):

    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.db_path = Path(self.temp_dir.name) / "test_luti.db"
        self.app = create_app(db_path=self.db_path)
        self.client = TestClient(self.app)

    def tearDown(self):
        self.temp_dir.cleanup()

    def test_create_get_list_update_and_delete_project(self):
        created = self.client.post(
            "/projects",
            json={
                "name": "Luti MVP",
                "objective": "Windows desktop companion",
                "progress_note": "Backend API started",
            },
        )
        self.assertEqual(created.status_code, 201)
        project = created.json()
        project_id = project["id"]
        self.assertEqual(project["status"], "active")

        fetched = self.client.get(f"/projects/{project_id}")
        self.assertEqual(fetched.status_code, 200)
        self.assertEqual(fetched.json()["name"], "Luti MVP")

        listed = self.client.get("/projects")
        self.assertEqual(listed.status_code, 200)
        self.assertEqual(len(listed.json()), 1)

        updated = self.client.patch(
            f"/projects/{project_id}",
            json={"status": "completed", "progress_note": "Done"},
        )
        self.assertEqual(updated.status_code, 200)
        self.assertEqual(updated.json()["status"], "completed")
        self.assertEqual(updated.json()["progress_note"], "Done")

        deleted = self.client.delete(f"/projects/{project_id}")
        self.assertEqual(deleted.status_code, 200)
        self.assertEqual(deleted.json(), {"deleted": project_id})

        self.assertEqual(self.client.get(f"/projects/{project_id}").status_code, 404)
        self.assertEqual(self.client.delete(f"/projects/{project_id}").status_code, 404)

    def test_validation_and_missing_project_errors(self):
        self.assertEqual(
            self.client.post("/projects", json={"name": "   "}).status_code,
            400,
        )
        self.assertEqual(
            self.client.patch("/projects/missing", json={"name": "X"}).status_code,
            404,
        )

        project_id = self.client.post("/projects", json={"name": "Valid"}).json()["id"]
        self.assertEqual(
            self.client.patch(f"/projects/{project_id}", json={"name": "   "}).status_code,
            400,
        )

    def test_project_decisions_and_tasks_and_delete_behavior(self):
        self.assertEqual(self.client.get("/projects/missing/decisions").status_code, 404)
        self.assertEqual(
            self.client.post(
                "/projects/missing/decisions",
                json={"decision": "Nope"},
            ).status_code,
            404,
        )
        self.assertEqual(self.client.get("/projects/missing/tasks").status_code, 404)

        project_id = self.client.post("/projects", json={"name": "Core"}).json()["id"]

        self.assertEqual(
            self.client.post(
                f"/projects/{project_id}/decisions",
                json={"decision": "   "},
            ).status_code,
            400,
        )

        added = self.client.post(
            f"/projects/{project_id}/decisions",
            json={"decision": "Keep Python + SQLite core"},
        )
        self.assertEqual(added.status_code, 201)

        decisions = self.client.get(f"/projects/{project_id}/decisions")
        self.assertEqual(decisions.status_code, 200)
        self.assertEqual(len(decisions.json()), 1)

        task_id = self.client.post(
            "/tasks",
            json={"title": "Linked task", "project_id": project_id},
        ).json()["id"]

        project_tasks = self.client.get(f"/projects/{project_id}/tasks")
        self.assertEqual(project_tasks.status_code, 200)
        self.assertEqual([item["id"] for item in project_tasks.json()], [task_id])

        # Deleting project keeps the linked task with project_id = None
        self.assertEqual(self.client.delete(f"/projects/{project_id}").status_code, 200)
        reloaded_task = self.client.get(f"/tasks/{task_id}")
        self.assertEqual(reloaded_task.status_code, 200)
        self.assertIsNone(reloaded_task.json()["project_id"])


if __name__ == "__main__":
    unittest.main()
