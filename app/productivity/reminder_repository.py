from datetime import datetime, timezone

from app.productivity.models import (
    Reminder,
    ReminderStatus,
    _normalize_to_utc,
)


class ReminderRepository:

    def __init__(self, connection):
        self.connection = connection

    def add(self, reminder: Reminder):
        self.connection.execute(
            """
            INSERT INTO reminders (
                id,
                title,
                message,
                remind_at,
                status,
                task_id,
                created_at,
                updated_at,
                triggered_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                reminder.id,
                reminder.title,
                reminder.message,
                reminder.remind_at.isoformat(),
                reminder.status.value,
                reminder.task_id,
                reminder.created_at.isoformat(),
                reminder.updated_at.isoformat(),
                (
                    reminder.triggered_at.isoformat()
                    if reminder.triggered_at
                    else None
                ),
            ),
        )

        self.connection.commit()

    def get_by_id(self, reminder_id: str):
        row = self.connection.execute(
            """
            SELECT * FROM reminders
            WHERE id = ?
            """,
            (reminder_id,),
        ).fetchone()

        return self._row_to_reminder(row)

    def get_all(self):
        rows = self.connection.execute(
            """
            SELECT * FROM reminders
            ORDER BY remind_at ASC
            """
        ).fetchall()

        return [self._row_to_reminder(row) for row in rows]

    def get_due(self, now: datetime | None = None):
        cutoff = _normalize_to_utc(
            now if now is not None else datetime.now(timezone.utc)
        ).isoformat()

        rows = self.connection.execute(
            """
            SELECT * FROM reminders
            WHERE status = ?
            AND remind_at <= ?
            ORDER BY remind_at ASC
            """,
            (ReminderStatus.PENDING.value, cutoff),
        ).fetchall()

        return [self._row_to_reminder(row) for row in rows]

    def update(self, reminder: Reminder):
        reminder.remind_at = _normalize_to_utc(reminder.remind_at)
        reminder.updated_at = datetime.now(timezone.utc)

        result = self.connection.execute(
            """
            UPDATE reminders
            SET
                title = ?,
                message = ?,
                remind_at = ?,
                status = ?,
                task_id = ?,
                updated_at = ?,
                triggered_at = ?
            WHERE id = ?
            """,
            (
                reminder.title,
                reminder.message,
                reminder.remind_at.isoformat(),
                reminder.status.value,
                reminder.task_id,
                reminder.updated_at.isoformat(),
                (
                    reminder.triggered_at.isoformat()
                    if reminder.triggered_at
                    else None
                ),
                reminder.id,
            ),
        )

        self.connection.commit()

        return result.rowcount > 0

    def delete(self, reminder_id: str):
        result = self.connection.execute(
            """
            DELETE FROM reminders
            WHERE id = ?
            """,
            (reminder_id,),
        )

        self.connection.commit()

        return result.rowcount > 0

    def _row_to_reminder(self, row):
        if row is None:
            return None

        return Reminder(
            id=row["id"],
            title=row["title"],
            message=row["message"],
            remind_at=datetime.fromisoformat(row["remind_at"]),
            status=ReminderStatus(row["status"]),
            task_id=row["task_id"],
            created_at=datetime.fromisoformat(row["created_at"]),
            updated_at=datetime.fromisoformat(row["updated_at"]),
            triggered_at=(
                datetime.fromisoformat(row["triggered_at"])
                if row["triggered_at"]
                else None
            ),
        )
