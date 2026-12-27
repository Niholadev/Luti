from pathlib import Path
import tempfile
import unittest

from app.core.settings import SettingsRepository
from app.database.connection import (
    get_connection,
    initialize_database,
)


class TestSettingsRepository(unittest.TestCase):

    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.db_path = Path(self.temp_dir.name) / "test_luti.db"
        initialize_database(self.db_path)

        self.connection = get_connection(self.db_path)
        self.repository = SettingsRepository(self.connection)

    def tearDown(self):
        self.connection.close()
        self.temp_dir.cleanup()

    def test_get_missing_key_returns_default(self):
        self.assertIsNone(self.repository.get("missing"))
        self.assertEqual(self.repository.get("missing", "fallback"), "fallback")

    def test_set_and_get_preserves_json_types(self):
        values = {
            "quiet_mode": True,
            "voice_volume": 0.75,
            "max_retries": 3,
            "provider": "ollama",
            "tags": ["focus", "quiet"],
            "nested": {"enabled": False},
            "empty": None,
        }

        for key, value in values.items():
            self.repository.set(key, value)

        for key, expected in values.items():
            self.assertEqual(self.repository.get(key), expected)

    def test_set_overwrites_existing_value(self):
        self.repository.set("theme", "light")
        self.repository.set("theme", "dark")

        self.assertEqual(self.repository.get("theme"), "dark")

    def test_empty_key_is_rejected(self):
        with self.assertRaises(ValueError):
            self.repository.set("   ", True)

    def test_get_all_returns_sorted_settings(self):
        self.repository.set("b_key", 2)
        self.repository.set("a_key", 1)

        self.assertEqual(
            self.repository.get_all(),
            {"a_key": 1, "b_key": 2},
        )

    def test_delete_existing_and_nonexistent_setting(self):
        self.repository.set("startup", True)

        self.assertTrue(self.repository.delete("startup"))
        self.assertIsNone(self.repository.get("startup"))
        self.assertFalse(self.repository.delete("startup"))

    def test_settings_persist_across_connections(self):
        self.repository.set("onboarding_complete", True)
        self.connection.close()

        reopened = get_connection(self.db_path)
        try:
            repo = SettingsRepository(reopened)
            self.assertIs(repo.get("onboarding_complete"), True)
        finally:
            reopened.close()

        # Re-open self.connection so tearDown closes cleanly.
        self.connection = get_connection(self.db_path)


if __name__ == "__main__":
    unittest.main()
