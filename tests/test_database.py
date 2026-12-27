
import unittest

from app.database.connection import (
    get_connection,
    initialize_database,
)


class TestDatabase(unittest.TestCase):

    def test_database_initialization(self):
        initialize_database()

        connection = get_connection()

        try:
            result = connection.execute("""
                SELECT name
                FROM sqlite_master
                WHERE type = 'table'
                AND name = 'tasks'
            """).fetchone()

            self.assertIsNotNone(result)
            self.assertEqual(result["name"], "tasks")

        finally:
            connection.close()


if __name__ == "__main__":
    unittest.main()
