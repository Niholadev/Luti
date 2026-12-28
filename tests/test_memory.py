from pathlib import Path
import tempfile
import unittest

from fastapi.testclient import TestClient

from app.database.connection import get_connection, initialize_database
from app.memory.models import MemoryRecord
from app.memory.repository import MemoryRepository
from app.memory.short_term import ShortTermMemory
from app.server.app import create_app


class TestShortTermMemory(unittest.TestCase):

    def test_buffer_bounds_and_clear(self):
        buffer = ShortTermMemory(max_messages=2)
        buffer.add_message("user", "First")
        buffer.add_message("assistant", "Second")
        buffer.add_message("user", "Third")

        messages = buffer.get_messages()
        self.assertEqual([item.content for item in messages], ["Second", "Third"])

        buffer.clear()
        self.assertEqual(buffer.get_messages(), [])

    def test_invalid_max_messages_rejected(self):
        with self.assertRaises(ValueError):
            ShortTermMemory(max_messages=0)


class TestMemoryRepository(unittest.TestCase):

    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.db_path = Path(self.temp_dir.name) / "test_luti.db"
        initialize_database(self.db_path)

        self.connection = get_connection(self.db_path)
        self.repository = MemoryRepository(self.connection)

    def tearDown(self):
        self.connection.close()
        self.temp_dir.cleanup()

    def test_sensitive_memory_requires_permission_by_default(self):
        normal = MemoryRecord(content="Prefers navy blue and yellow theme.")
        sensitive = MemoryRecord(content="Private note", is_sensitive=True)

        self.assertTrue(normal.permission_granted)
        self.assertFalse(sensitive.permission_granted)

    def test_empty_content_rejected(self):
        with self.assertRaises(ValueError):
            MemoryRecord(content="   ")

    def test_crud_search_filter_and_clear(self):
        pref = MemoryRecord(
            content="Likes dark navy UI",
            category="preference",
            source="chat",
            reason="User stated theme choice",
        )
        secret = MemoryRecord(
            content="Sensitive personal detail",
            category="personal",
            is_sensitive=True,
        )

        self.repository.add(pref)
        self.repository.add(secret)

        self.assertEqual(len(self.repository.search(query="navy")), 1)
        self.assertEqual(len(self.repository.search(category="personal")), 1)
        self.assertEqual(
            [item.id for item in self.repository.search(approved_only=True)],
            [pref.id],
        )

        secret.permission_granted = True
        self.assertTrue(self.repository.update(secret))
        self.assertEqual(len(self.repository.search(approved_only=True)), 2)

        self.assertTrue(self.repository.delete(pref.id))
        self.assertIsNone(self.repository.get_by_id(pref.id))

        cleared = self.repository.clear_all()
        self.assertEqual(cleared, 1)
        self.assertEqual(self.repository.search(), [])


class TestMemoriesAPI(unittest.TestCase):

    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.db_path = Path(self.temp_dir.name) / "test_luti.db"
        self.app = create_app(db_path=self.db_path)
        self.client = TestClient(self.app)

    def tearDown(self):
        self.temp_dir.cleanup()

    def test_memories_lifecycle_search_permissions_and_clear(self):
        pref_resp = self.client.post(
            "/memories",
            json={
                "content": "Uses Intel i5-8250U with 12 GB RAM",
                "category": "hardware",
                "source": "spec",
                "reason": "Needed for performance budgeting",
            },
        )
        self.assertEqual(pref_resp.status_code, 201)
        pref_id = pref_resp.json()["id"]
        self.assertTrue(pref_resp.json()["permission_granted"])

        sens_resp = self.client.post(
            "/memories",
            json={
                "content": "Temporary sensitive note",
                "is_sensitive": True,
            },
        )
        self.assertEqual(sens_resp.status_code, 201)
        sens_id = sens_resp.json()["id"]
        self.assertFalse(sens_resp.json()["permission_granted"])

        approved = self.client.get("/memories?approved_only=true")
        self.assertEqual([item["id"] for item in approved.json()], [pref_id])

        search = self.client.get("/memories?q=i5-8250U")
        self.assertEqual([item["id"] for item in search.json()], [pref_id])

        patched = self.client.patch(
            f"/memories/{sens_id}",
            json={"permission_granted": True, "reason": "User approved"},
        )
        self.assertEqual(patched.status_code, 200)
        self.assertTrue(patched.json()["permission_granted"])

        self.assertEqual(self.client.delete(f"/memories/{pref_id}").status_code, 200)
        self.assertEqual(self.client.get(f"/memories/{pref_id}").status_code, 404)

        cleared = self.client.delete("/memories")
        self.assertEqual(cleared.status_code, 200)
        self.assertEqual(cleared.json(), {"cleared": 1})
        self.assertEqual(self.client.get("/memories").json(), [])

    def test_validation_and_missing_memory(self):
        self.assertEqual(
            self.client.post("/memories", json={"content": "   "}).status_code,
            400,
        )
        self.assertEqual(
            self.client.patch("/memories/missing", json={"content": "X"}).status_code,
            404,
        )
        self.assertEqual(self.client.delete("/memories/missing").status_code, 404)


if __name__ == "__main__":
    unittest.main()
