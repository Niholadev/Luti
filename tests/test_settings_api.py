from pathlib import Path
import tempfile
import unittest

from fastapi.testclient import TestClient

from app.server.app import create_app


class TestSettingsAPI(unittest.TestCase):

    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.db_path = Path(self.temp_dir.name) / "test_luti.db"
        self.app = create_app(db_path=self.db_path)
        self.client = TestClient(self.app)

    def tearDown(self):
        self.temp_dir.cleanup()

    def test_list_settings_starts_empty(self):
        response = self.client.get("/settings")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {})

    def test_put_get_and_list_preserve_json_types(self):
        samples = {
            "quiet_mode": True,
            "volume": 0.65,
            "retries": 2,
            "provider": "ollama",
            "nullable": None,
            "nested": {"enabled": False},
        }

        for key, value in samples.items():
            response = self.client.put(f"/settings/{key}", json={"value": value})
            self.assertEqual(response.status_code, 200)
            self.assertEqual(response.json(), {"key": key, "value": value})

        for key, expected in samples.items():
            response = self.client.get(f"/settings/{key}")
            self.assertEqual(response.status_code, 200)
            self.assertEqual(response.json(), {"key": key, "value": expected})

        listed = self.client.get("/settings")
        self.assertEqual(listed.status_code, 200)
        self.assertEqual(listed.json(), samples)

    def test_get_missing_setting_returns_404(self):
        response = self.client.get("/settings/does_not_exist")

        self.assertEqual(response.status_code, 404)

    def test_put_blank_key_returns_400(self):
        response = self.client.put("/settings/%20%20", json={"value": True})

        self.assertEqual(response.status_code, 400)

    def test_delete_setting_and_404_when_missing(self):
        self.client.put("/settings/startup", json={"value": True})

        deleted = self.client.delete("/settings/startup")
        self.assertEqual(deleted.status_code, 200)
        self.assertEqual(deleted.json(), {"deleted": "startup"})

        missing = self.client.delete("/settings/startup")
        self.assertEqual(missing.status_code, 404)

    def test_settings_persist_across_app_instances(self):
        self.client.put("/settings/theme", json={"value": "dark"})

        restarted_app = create_app(db_path=self.db_path)
        restarted_client = TestClient(restarted_app)

        response = restarted_client.get("/settings/theme")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"key": "theme", "value": "dark"})


if __name__ == "__main__":
    unittest.main()
