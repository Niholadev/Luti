from datetime import datetime, timezone
import sqlite3
from pathlib import Path


PROJECT_ROOT = Path(__file__).resolve().parents[2]

DATABASE_DIRECTORY = PROJECT_ROOT / "data"
DATABASE_PATH = DATABASE_DIRECTORY / "luti.db"

MIGRATIONS = [
    (
        1,
        "create_tasks_table",
        (
            """
            CREATE TABLE IF NOT EXISTS tasks (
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
            """,
        ),
    ),
    (
        2,
        "create_settings_table",
        (
            """
            CREATE TABLE IF NOT EXISTS settings (
                key TEXT PRIMARY KEY,
                value TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
            """,
        ),
    ),
    (
        3,
        "create_projects_and_decisions_tables",
        (
            """
            CREATE TABLE IF NOT EXISTS projects (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                objective TEXT NOT NULL DEFAULT '',
                status TEXT NOT NULL,
                progress_note TEXT NOT NULL DEFAULT '',
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
            """,
            """
            CREATE TABLE IF NOT EXISTS project_decisions (
                id TEXT PRIMARY KEY,
                project_id TEXT NOT NULL,
                decision TEXT NOT NULL,
                created_at TEXT NOT NULL,
                FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
            )
            """,
        ),
    ),
    (
        4,
        "add_project_id_to_tasks",
        (
            """
            ALTER TABLE tasks
            ADD COLUMN project_id TEXT REFERENCES projects(id) ON DELETE SET NULL
            """,
        ),
    ),
    (
        5,
        "create_reminders_table",
        (
            """
            CREATE TABLE IF NOT EXISTS reminders (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                message TEXT NOT NULL DEFAULT '',
                remind_at TEXT NOT NULL,
                status TEXT NOT NULL,
                task_id TEXT,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                triggered_at TEXT,
                FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE SET NULL
            )
            """,
        ),
    ),
    (
        6,
        "create_memories_table",
        (
            """
            CREATE TABLE IF NOT EXISTS memories (
                id TEXT PRIMARY KEY,
                content TEXT NOT NULL,
                category TEXT NOT NULL DEFAULT 'general',
                source TEXT NOT NULL DEFAULT 'user',
                reason TEXT NOT NULL DEFAULT '',
                is_sensitive INTEGER NOT NULL DEFAULT 0,
                permission_granted INTEGER NOT NULL DEFAULT 1,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
            """,
        ),
    ),
]


def get_connection(db_path=None):
    if db_path == ":memory:":
        connection = sqlite3.connect(":memory:")
    else:
        target_path = Path(db_path) if db_path is not None else DATABASE_PATH
        target_path.parent.mkdir(parents=True, exist_ok=True)
        connection = sqlite3.connect(target_path)

    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")

    return connection


def _ensure_migrations_table(connection):
    connection.execute("""
        CREATE TABLE IF NOT EXISTS schema_migrations (
            version INTEGER PRIMARY KEY,
            description TEXT NOT NULL,
            applied_at TEXT NOT NULL
        )
    """)


def apply_migrations(connection):
    _ensure_migrations_table(connection)

    applied_versions = {
        row["version"]
        for row in connection.execute(
            "SELECT version FROM schema_migrations"
        ).fetchall()
    }

    for version, description, statements in sorted(
        MIGRATIONS, key=lambda migration: migration[0]
    ):
        if version in applied_versions:
            continue

        applied_at = datetime.now(timezone.utc).isoformat()

        with connection:
            for statement in statements:
                connection.execute(statement)

            connection.execute(
                """
                INSERT INTO schema_migrations (version, description, applied_at)
                VALUES (?, ?, ?)
                """,
                (version, description, applied_at),
            )


def initialize_database(db_path=None):
    connection = get_connection(db_path)

    try:
        apply_migrations(connection)
    finally:
        connection.close()

