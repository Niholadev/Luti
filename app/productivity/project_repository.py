from datetime import datetime, timezone

from app.productivity.models import (
    Project,
    ProjectDecision,
    ProjectStatus,
)


class ProjectRepository:

    def __init__(self, connection):
        self.connection = connection

    def add(self, project):
        self.connection.execute(
            """
            INSERT INTO projects (
                id,
                name,
                objective,
                status,
                progress_note,
                created_at,
                updated_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                project.id,
                project.name,
                project.objective,
                project.status.value,
                project.progress_note,
                project.created_at.isoformat(),
                project.updated_at.isoformat(),
            ),
        )

        self.connection.commit()

    def get_by_id(self, project_id):
        row = self.connection.execute(
            """
            SELECT * FROM projects
            WHERE id = ?
            """,
            (project_id,),
        ).fetchone()

        return self._row_to_project(row)

    def get_all(self):
        rows = self.connection.execute(
            """
            SELECT * FROM projects
            ORDER BY created_at DESC
            """
        ).fetchall()

        return [self._row_to_project(row) for row in rows]

    def update(self, project):
        project.updated_at = datetime.now(timezone.utc)

        result = self.connection.execute(
            """
            UPDATE projects
            SET
                name = ?,
                objective = ?,
                status = ?,
                progress_note = ?,
                updated_at = ?
            WHERE id = ?
            """,
            (
                project.name,
                project.objective,
                project.status.value,
                project.progress_note,
                project.updated_at.isoformat(),
                project.id,
            ),
        )

        self.connection.commit()

        return result.rowcount > 0

    def delete(self, project_id):
        result = self.connection.execute(
            """
            DELETE FROM projects
            WHERE id = ?
            """,
            (project_id,),
        )

        self.connection.commit()

        return result.rowcount > 0

    def add_decision(self, decision):
        self.connection.execute(
            """
            INSERT INTO project_decisions (
                id,
                project_id,
                decision,
                created_at
            )
            VALUES (?, ?, ?, ?)
            """,
            (
                decision.id,
                decision.project_id,
                decision.decision,
                decision.created_at.isoformat(),
            ),
        )

        self.connection.commit()

    def get_decisions(self, project_id):
        rows = self.connection.execute(
            """
            SELECT * FROM project_decisions
            WHERE project_id = ?
            ORDER BY created_at ASC
            """,
            (project_id,),
        ).fetchall()

        return [
            ProjectDecision(
                id=row["id"],
                project_id=row["project_id"],
                decision=row["decision"],
                created_at=datetime.fromisoformat(row["created_at"]),
            )
            for row in rows
        ]

    def _row_to_project(self, row):
        if row is None:
            return None

        return Project(
            id=row["id"],
            name=row["name"],
            objective=row["objective"],
            status=ProjectStatus(row["status"]),
            progress_note=row["progress_note"],
            created_at=datetime.fromisoformat(row["created_at"]),
            updated_at=datetime.fromisoformat(row["updated_at"]),
        )
