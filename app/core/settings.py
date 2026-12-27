from datetime import datetime, timezone
import json


class SettingsRepository:

    def __init__(self, connection):
        self.connection = connection

    def get(self, key, default=None):
        row = self.connection.execute(
            """
            SELECT value
            FROM settings
            WHERE key = ?
            """,
            (key,),
        ).fetchone()

        if row is None:
            return default

        return json.loads(row["value"])

    def set(self, key, value):
        normalized_key = key.strip() if isinstance(key, str) else ""

        if not normalized_key:
            raise ValueError("Setting key cannot be empty.")

        encoded_value = json.dumps(value)
        updated_at = datetime.now(timezone.utc).isoformat()

        self.connection.execute(
            """
            INSERT INTO settings (key, value, updated_at)
            VALUES (?, ?, ?)
            ON CONFLICT(key) DO UPDATE SET
                value = excluded.value,
                updated_at = excluded.updated_at
            """,
            (normalized_key, encoded_value, updated_at),
        )

        self.connection.commit()

    def get_all(self):
        rows = self.connection.execute(
            """
            SELECT key, value
            FROM settings
            ORDER BY key
            """
        ).fetchall()

        return {
            row["key"]: json.loads(row["value"])
            for row in rows
        }

    def delete(self, key):
        result = self.connection.execute(
            """
            DELETE FROM settings
            WHERE key = ?
            """,
            (key,),
        )

        self.connection.commit()

        return result.rowcount > 0
