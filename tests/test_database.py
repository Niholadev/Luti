from pathlib import Path
import sqlite3
import tempfile
import unittest

from app.database.connection import (
    DATABASE_PATH,
    get_connection,
    initialize_database,
)


class TestDatabase(unittest.TestCase):

    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.db_path = Path(self.temp_dir.name) / "test_luti.db"

    def tearDown(self):
        self.temp_dir.cleanup()

    def test_database_initialization_creates_tasks_and_records_migration(self):
        initialize_database(self.db_path)

        connection = get_connection(self.db_path)

        try:
            table_row = connection.execute("""
                SELECT name
                FROM sqlite_master
                WHERE type = 'table'
                AND name = 'tasks'
            """).fetchone()

            migration_rows = connection.execute("""
                SELECT version, description
                FROM schema_migrations
                ORDER BY version
            """).fetchall()

            self.assertIsNotNone(table_row)
            self.assertEqual(table_row["name"], "tasks")
            self.assertEqual(
                [(row["version"], row["description"]) for row in migration_rows],
                [
                    (1, "create_tasks_table"),
                    (2, "create_settings_table"),
                    (3, "create_projects_and_decisions_tables"),
                    (4, "add_project_id_to_tasks"),
                    (5, "create_reminders_table"),
                    (6, "create_memories_table"),
                ],
            )
        finally:
            connection.close()

    def test_database_initialization_is_idempotent(self):
        initialize_database(self.db_path)
        initialize_database(self.db_path)

        connection = get_connection(self.db_path)

        try:
            count = connection.execute(
                "SELECT COUNT(*) AS total FROM schema_migrations"
            ).fetchone()["total"]

            self.assertEqual(count, 6)
        finally:
            connection.close()

    def test_foreign_keys_are_enabled(self):
        connection = get_connection(self.db_path)

        try:
            enabled = connection.execute("PRAGMA foreign_keys").fetchone()[0]
            self.assertEqual(enabled, 1)
        finally:
            connection.close()

    def test_existing_tasks_preserved_during_migration(self):
        # Simulate a legacy database that already has a tasks table and data.
        legacy = sqlite3.connect(self.db_path)
        try:
            legacy.execute("""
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
            legacy.execute("""
                INSERT INTO tasks (
                    id, title, description, status, priority,
                    due_at, created_at, updated_at, completed_at
                )
                VALUES (
                    'task-1', 'Existing task', 'Keep me', 'pending', 'normal',
                    NULL, '2026-12-28T00:00:00+00:00',
                    '2026-12-28T00:00:00+00:00', NULL
                )
            """)
            legacy.commit()
        finally:
            legacy.close()

        initialize_database(self.db_path)

        connection = get_connection(self.db_path)
        try:
            row = connection.execute(
                "SELECT id, title, description, project_id FROM tasks WHERE id = 'task-1'"
            ).fetchone()

            self.assertIsNotNone(row)
            self.assertEqual(row["title"], "Existing task")
            self.assertEqual(row["description"], "Keep me")
            self.assertIsNone(row["project_id"])
        finally:
            connection.close()

    def test_in_memory_database_and_default_path(self):
        self.assertEqual(DATABASE_PATH.name, "luti.db")

        connection = get_connection(":memory:")
        try:
            enabled = connection.execute("PRAGMA foreign_keys").fetchone()[0]
            self.assertEqual(enabled, 1)
        finally:
            connection.close()


if __name__ == "__main__":
    unittest.main()
