from datetime import datetime, timezone

from app.memory.models import MemoryRecord


class MemoryRepository:

    def __init__(self, connection):
        self.connection = connection

    def add(self, record: MemoryRecord):
        self.connection.execute(
            """
            INSERT INTO memories (
                id,
                content,
                category,
                source,
                reason,
                is_sensitive,
                permission_granted,
                created_at,
                updated_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                record.id,
                record.content,
                record.category,
                record.source,
                record.reason,
                int(record.is_sensitive),
                int(bool(record.permission_granted)),
                record.created_at.isoformat(),
                record.updated_at.isoformat(),
            ),
        )

        self.connection.commit()

    def get_by_id(self, memory_id: str):
        row = self.connection.execute(
            """
            SELECT * FROM memories
            WHERE id = ?
            """,
            (memory_id,),
        ).fetchone()

        return self._row_to_record(row)

    def search(
        self,
        query: str | None = None,
        category: str | None = None,
        approved_only: bool = False,
    ):
        conditions = []
        params = []

        if query and query.strip():
            conditions.append("(content LIKE ? OR reason LIKE ?)")
            pattern = f"%{query.strip()}%"
            params.extend([pattern, pattern])

        if category and category.strip():
            conditions.append("category = ?")
            params.append(category.strip())

        if approved_only:
            conditions.append("permission_granted = 1")

        sql = "SELECT * FROM memories"
        if conditions:
            sql += " WHERE " + " AND ".join(conditions)
        sql += " ORDER BY updated_at DESC"

        rows = self.connection.execute(sql, tuple(params)).fetchall()
        return [self._row_to_record(row) for row in rows]

    def update(self, record: MemoryRecord):
        record.updated_at = datetime.now(timezone.utc)

        result = self.connection.execute(
            """
            UPDATE memories
            SET
                content = ?,
                category = ?,
                source = ?,
                reason = ?,
                is_sensitive = ?,
                permission_granted = ?,
                updated_at = ?
            WHERE id = ?
            """,
            (
                record.content,
                record.category,
                record.source,
                record.reason,
                int(record.is_sensitive),
                int(bool(record.permission_granted)),
                record.updated_at.isoformat(),
                record.id,
            ),
        )

        self.connection.commit()

        return result.rowcount > 0

    def delete(self, memory_id: str):
        result = self.connection.execute(
            """
            DELETE FROM memories
            WHERE id = ?
            """,
            (memory_id,),
        )

        self.connection.commit()

        return result.rowcount > 0

    def clear_all(self) -> int:
        result = self.connection.execute("DELETE FROM memories")
        self.connection.commit()
        return result.rowcount

    def _row_to_record(self, row):
        if row is None:
            return None

        return MemoryRecord(
            id=row["id"],
            content=row["content"],
            category=row["category"],
            source=row["source"],
            reason=row["reason"],
            is_sensitive=bool(row["is_sensitive"]),
            permission_granted=bool(row["permission_granted"]),
            created_at=datetime.fromisoformat(row["created_at"]),
            updated_at=datetime.fromisoformat(row["updated_at"]),
        )
