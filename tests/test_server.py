import asyncio
from pathlib import Path
import tempfile
import unittest

from fastapi.testclient import TestClient

from app.core.config import AppConfig
from app.server.app import create_app
from app.server.ws_manager import ConnectionManager


class _FakeWebSocket:

    def __init__(self, fail_on_send=False):
        self.fail_on_send = fail_on_send
        self.accepted = False
        self.sent_messages = []

    async def accept(self):
        self.accepted = True

    async def send_json(self, message):
        if self.fail_on_send:
            raise RuntimeError("Socket closed")
        self.sent_messages.append(message)


class TestServerBridge(unittest.TestCase):

    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.db_path = Path(self.temp_dir.name) / "test_luti.db"
        self.app = create_app(db_path=self.db_path)
        self.client = TestClient(self.app)

    def tearDown(self):
        self.temp_dir.cleanup()

    def test_root_endpoint(self):
        response = self.client.get("/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json(),
            {
                "app": AppConfig.APP_NAME,
                "version": AppConfig.VERSION,
                "status": "ok",
                "health": "/health",
                "docs": "/docs",
                "websocket": "/ws",
            },
        )

    def test_health_endpoint(self):
        response = self.client.get(
            "/health",
            headers={"Origin": "http://localhost:5173"},
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.headers.get("access-control-allow-origin"),
            "http://localhost:5173",
        )
        self.assertEqual(
            response.json(),
            {
                "status": "ok",
                "app": AppConfig.APP_NAME,
                "version": AppConfig.VERSION,
            },
        )

    def test_character_state_get_update_and_broadcast(self):
        initial = self.client.get("/character/state")
        self.assertEqual(initial.status_code, 200)
        self.assertEqual(initial.json(), {"state": "idle"})

        with self.client.websocket_connect("/ws") as websocket:
            welcome = websocket.receive_json()
            self.assertEqual(welcome["state"], "idle")

            updated = self.client.post(
                "/character/state",
                json={"state": "happy"},
            )
            self.assertEqual(updated.status_code, 200)
            self.assertEqual(updated.json(), {"state": "happy"})

            event = websocket.receive_json()
            self.assertEqual(
                event,
                {"type": "animation", "state": "happy"},
            )

        with self.client.websocket_connect("/ws") as reconnected:
            welcome = reconnected.receive_json()
            self.assertEqual(welcome["state"], "happy")

    def test_character_state_rejects_invalid_state(self):
        response = self.client.post(
            "/character/state",
            json={"state": "flying"},
        )

        self.assertEqual(response.status_code, 422)
        self.assertEqual(
            self.client.get("/character/state").json(),
            {"state": "idle"},
        )

    def test_websocket_handshake_and_valid_json_ack(self):
        with self.client.websocket_connect("/ws") as websocket:
            welcome = websocket.receive_json()
            self.assertEqual(
                welcome,
                {
                    "type": "connected",
                    "app": AppConfig.APP_NAME,
                    "version": AppConfig.VERSION,
                    "state": "idle",
                },
            )

            websocket.send_json({"type": "ping", "value": 1})
            reply = websocket.receive_json()
            self.assertEqual(
                reply,
                {
                    "type": "ack",
                    "received": {"type": "ping", "value": 1},
                },
            )

    def test_websocket_rejects_invalid_and_non_object_json(self):
        with self.client.websocket_connect("/ws") as websocket:
            websocket.receive_json()  # welcome

            websocket.send_text("{not valid json")
            error = websocket.receive_json()
            self.assertEqual(error["type"], "error")
            self.assertEqual(error["message"], "Invalid JSON message.")

            websocket.send_text("[1, 2, 3]")
            error = websocket.receive_json()
            self.assertEqual(error["type"], "error")
            self.assertEqual(error["message"], "Message must be a JSON object.")

    def test_connection_manager_broadcast_and_disconnect_cleanup(self):
        async def run_scenario():
            manager = ConnectionManager()
            healthy = _FakeWebSocket()
            broken = _FakeWebSocket(fail_on_send=True)

            await manager.connect(healthy)
            await manager.connect(broken)

            await manager.broadcast_json({"type": "animation", "state": "happy"})

            self.assertEqual(
                healthy.sent_messages,
                [{"type": "animation", "state": "happy"}],
            )
            self.assertEqual(manager.active_connections, [healthy])

        asyncio.run(run_scenario())


if __name__ == "__main__":
    unittest.main()
