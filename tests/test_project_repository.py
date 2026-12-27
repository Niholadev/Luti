from pathlib import Path
import sqlite3
import tempfile
import unittest

from app.database.connection import (
    get_connection,
    initialize_database,
)
from app.productivity.models import (
    Project,
    ProjectDecision,
    ProjectStatus,
)
from app.productivity.project_repository import ProjectRepository


class TestProjectRepository(unittest.TestCase):

    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.db_path = Path(self.temp_dir.name) / "test_luti.db"
        initialize_database(self.db_path)

        self.connection = get_connection(self.db_path)
        self.repository = ProjectRepository(self.connection)

    def tearDown(self):
        self.connection.close()
        self.temp_dir.cleanup()

    def test_empty_project_name_is_rejected(self):
        with self.assertRaises(ValueError):
            Project(name="   ")

    def test_empty_decision_or_project_id_is_rejected(self):
        with self.assertRaises(ValueError):
            ProjectDecision(project_id="", decision="Valid decision")

        with self.assertRaises(ValueError):
            ProjectDecision(project_id="proj-1", decision="   ")

    def test_add_and_get_project_by_id(self):
        project = Project(
            name="Luti MVP",
            objective="Ship a working Windows desktop companion.",
            progress_note="Database foundation done.",
        )

        self.repository.add(project)
        result = self.repository.get_by_id(project.id)

        self.assertIsInstance(result, Project)
        self.assertEqual(result.id, project.id)
        self.assertEqual(result.name, "Luti MVP")
        self.assertEqual(result.status, ProjectStatus.ACTIVE)
        self.assertEqual(result.progress_note, "Database foundation done.")

    def test_get_nonexistent_project_returns_none(self):
        self.assertIsNone(self.repository.get_by_id("missing-id"))

    def test_get_all_projects(self):
        self.repository.add(Project(name="Alpha"))
        self.repository.add(Project(name="Beta"))

        results = self.repository.get_all()

        self.assertEqual(len(results), 2)
        self.assertTrue(all(isinstance(item, Project) for item in results))

    def test_update_project(self):
        project = Project(name="Luti")
        self.repository.add(project)

        project.status = ProjectStatus.COMPLETED
        project.progress_note = "All acceptance criteria met."

        self.assertTrue(self.repository.update(project))
        updated = self.repository.get_by_id(project.id)

        self.assertEqual(updated.status, ProjectStatus.COMPLETED)
        self.assertEqual(updated.progress_note, "All acceptance criteria met.")

    def test_update_nonexistent_project_returns_false(self):
        project = Project(name="Ghost project")
        self.assertFalse(self.repository.update(project))

    def test_delete_project(self):
        project = Project(name="Disposable")
        self.repository.add(project)

        self.assertTrue(self.repository.delete(project.id))
        self.assertIsNone(self.repository.get_by_id(project.id))
        self.assertFalse(self.repository.delete(project.id))

    def test_add_and_get_decisions(self):
        project = Project(name="Luti")
        self.repository.add(project)

        first = ProjectDecision(
            project_id=project.id,
            decision="Use Python + SQLite for core backend.",
        )
        second = ProjectDecision(
            project_id=project.id,
            decision="Keep Electron + Three.js for MVP pending benchmark.",
        )

        self.repository.add_decision(first)
        self.repository.add_decision(second)

        decisions = self.repository.get_decisions(project.id)

        self.assertEqual(len(decisions), 2)
        self.assertEqual(decisions[0].decision, first.decision)
        self.assertEqual(decisions[1].decision, second.decision)

    def test_decision_requires_existing_project(self):
        decision = ProjectDecision(
            project_id="nonexistent-project",
            decision="Should fail foreign key check.",
        )

        with self.assertRaises(sqlite3.IntegrityError):
            self.repository.add_decision(decision)

    def test_deleting_project_cascades_decisions(self):
        project = Project(name="Cascade test")
        self.repository.add(project)
        self.repository.add_decision(
            ProjectDecision(
                project_id=project.id,
                decision="Should be removed with the project.",
            )
        )

        self.assertTrue(self.repository.delete(project.id))
        self.assertEqual(self.repository.get_decisions(project.id), [])


if __name__ == "__main__":
    unittest.main()
