from pathlib import Path
import tempfile
import unittest

from fastapi.testclient import TestClient

from app.behaviour.engine import BehaviourEngine
from app.behaviour.personality import PersonalityService
from app.core.settings import SettingsRepository
from app.database.connection import get_connection, initialize_database
from app.server.app import create_app


class TestBehaviourEngine(unittest.TestCase):

    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.db_path = Path(self.temp_dir.name) / "test_luti.db"
        initialize_database(self.db_path)

        self.connection = get_connection(self.db_path)
        self.settings = SettingsRepository(self.connection)
        self.personality = PersonalityService(self.settings)
        self.engine = BehaviourEngine(self.personality)

    def tearDown(self):
        self.connection.close()
        self.temp_dir.cleanup()

    def test_gradual_adaptation_and_reset_preserves_other_settings(self):
        self.settings.set("theme", "navy-yellow")

        adaptations = self.personality.adapt("playfulness", 0.5)
        # Capped to MAX_ADAPTATION_STEP (0.1) per adaptation call
        self.assertEqual(adaptations["playfulness"], 0.1)

        with self.assertRaises(ValueError):
            self.personality.adapt("nonexistent", 0.1)

        self.personality.reset_adaptations()
        self.assertEqual(self.personality.get_adaptations(), {})
        self.assertEqual(self.settings.get("theme"), "navy-yellow")

    def test_events_and_quiet_mode(self):
        happy = self.engine.evaluate("task_completed")
        self.assertEqual(happy.animation_state, "happy")
        self.assertTrue(happy.allow_proactive)

        idle = self.engine.evaluate("user_idle")
        self.assertEqual(idle.animation_state, "sleeping")
        self.assertFalse(idle.allow_proactive)

        self.personality.set_quiet_mode(True)
        quiet_reminder = self.engine.evaluate("reminder_due")
        self.assertEqual(quiet_reminder.animation_state, "idle")
        self.assertFalse(quiet_reminder.allow_proactive)


class TestBehaviourAPI(unittest.TestCase):

    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.db_path = Path(self.temp_dir.name) / "test_luti.db"
        self.app = create_app(db_path=self.db_path)
        self.client = TestClient(self.app)

    def tearDown(self):
        self.temp_dir.cleanup()

    def test_status_events_broadcast_quiet_mode_and_reset(self):
        self.client.put("/settings/theme", json={"value": "navy-yellow"})

        status = self.client.get("/behaviour/status")
        self.assertEqual(status.status_code, 200)
        self.assertEqual(status.json()["character_state"], "idle")
        self.assertFalse(status.json()["quiet_mode"])

        with self.client.websocket_connect("/ws") as websocket:
            websocket.receive_json()  # connected

            event_resp = self.client.post(
                "/behaviour/event",
                json={"event": "task_completed"},
            )
            self.assertEqual(event_resp.status_code, 200)
            self.assertEqual(event_resp.json()["animation_state"], "happy")
            self.assertTrue(event_resp.json()["allow_proactive"])

            ws_msg = websocket.receive_json()
            self.assertEqual(ws_msg, {"type": "animation", "state": "happy"})

        quiet_resp = self.client.post(
            "/behaviour/quiet-mode",
            json={"enabled": True},
        )
        self.assertEqual(quiet_resp.status_code, 200)
        self.assertTrue(quiet_resp.json()["quiet_mode"])

        reminder_resp = self.client.post(
            "/behaviour/event",
            json={"event": "reminder_due"},
        )
        self.assertEqual(reminder_resp.status_code, 200)
        self.assertFalse(reminder_resp.json()["allow_proactive"])
        self.assertEqual(reminder_resp.json()["animation_state"], "idle")

        adapt_resp = self.client.post(
            "/behaviour/adapt",
            json={"trait": "warmth", "delta": 0.05},
        )
        self.assertEqual(adapt_resp.status_code, 200)
        self.assertEqual(adapt_resp.json()["adaptations"]["warmth"], 0.05)

        reset_resp = self.client.post("/behaviour/reset-adaptations")
        self.assertEqual(reset_resp.status_code, 200)
        self.assertEqual(reset_resp.json()["adaptations"], {})

        # Unrelated settings preserved
        theme = self.client.get("/settings/theme")
        self.assertEqual(theme.json()["value"], "navy-yellow")

    def test_invalid_trait_returns_400(self):
        response = self.client.post(
            "/behaviour/adapt",
            json={"trait": "unknown", "delta": 0.05},
        )
        self.assertEqual(response.status_code, 400)


if __name__ == "__main__":
    unittest.main()
