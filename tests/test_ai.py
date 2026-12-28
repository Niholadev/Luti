import json
from pathlib import Path
import tempfile
import unittest

from fastapi.testclient import TestClient
import httpx

from app.ai.ollama_provider import OllamaProvider
from app.ai.provider import AIProvider, AIProviderError, AIResponse, ChatMessage
from app.ai.service import ChatService
from app.server.app import create_app


class _StubProvider(AIProvider):

    def __init__(self, available=True, reply="Woof! Ready to help.", fail=False):
        self.available = available
        self.reply = reply
        self.fail = fail
        self.received_messages = []

    @property
    def name(self) -> str:
        return "stub"

    @property
    def default_model(self) -> str:
        return "stub-model"

    def is_available(self) -> bool:
        return self.available

    def generate(self, messages, model=None) -> AIResponse:
        self.received_messages = list(messages)
        if self.fail:
            raise AIProviderError("Simulated outage")
        return AIResponse(
            content=self.reply,
            provider=self.name,
            model=model or self.default_model,
        )


class TestOllamaProvider(unittest.TestCase):

    def test_empty_chat_message_rejected(self):
        with self.assertRaises(ValueError):
            ChatMessage(role="user", content="   ")

    def test_is_available_true_and_false(self):
        ok_transport = httpx.MockTransport(
            lambda request: httpx.Response(200, json={"models": []})
        )
        ok_provider = OllamaProvider(transport=ok_transport)
        self.assertTrue(ok_provider.is_available())

        def raise_connect_error(request):
            raise httpx.ConnectError("Connection refused", request=request)

        down_provider = OllamaProvider(
            transport=httpx.MockTransport(raise_connect_error)
        )
        self.assertFalse(down_provider.is_available())

    def test_generate_sends_messages_and_returns_response(self):
        captured = {}

        def handler(request):
            captured["path"] = request.url.path
            captured["body"] = json.loads(request.content.decode("utf-8"))
            return httpx.Response(
                200,
                json={
                    "model": "llama3.2",
                    "message": {"role": "assistant", "content": "Hello!"},
                },
            )

        provider = OllamaProvider(transport=httpx.MockTransport(handler))
        reply = provider.generate([ChatMessage(role="user", content="Hi")])

        self.assertEqual(captured["path"], "/api/chat")
        self.assertFalse(captured["body"]["stream"])
        self.assertEqual(reply.content, "Hello!")
        self.assertEqual(reply.provider, "ollama")
        self.assertEqual(reply.model, "llama3.2")

    def test_generate_raises_provider_error_on_failure_or_empty_content(self):
        error_provider = OllamaProvider(
            transport=httpx.MockTransport(
                lambda request: httpx.Response(500, text="Server error")
            )
        )
        with self.assertRaises(AIProviderError):
            error_provider.generate([ChatMessage(role="user", content="Hi")])

        empty_provider = OllamaProvider(
            transport=httpx.MockTransport(
                lambda request: httpx.Response(
                    200, json={"message": {"content": "   "}}
                )
            )
        )
        with self.assertRaises(AIProviderError):
            empty_provider.generate([ChatMessage(role="user", content="Hi")])


class TestChatAPI(unittest.TestCase):

    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.db_path = Path(self.temp_dir.name) / "test_luti.db"

    def tearDown(self):
        self.temp_dir.cleanup()

    def test_status_and_chat_success_with_history(self):
        provider = _StubProvider()
        client = TestClient(create_app(db_path=self.db_path, ai_provider=provider))

        status_resp = client.get("/ai/status")
        self.assertEqual(status_resp.status_code, 200)
        self.assertEqual(
            status_resp.json(),
            {
                "provider": "stub",
                "model": "stub-model",
                "available": True,
                "cloud_enabled": False,
            },
        )

        chat_resp = client.post(
            "/chat",
            json={
                "message": "What next?",
                "history": [{"role": "user", "content": "Hi Luti"}],
            },
        )
        self.assertEqual(chat_resp.status_code, 200)
        self.assertEqual(
            chat_resp.json(),
            {
                "reply": "Woof! Ready to help.",
                "provider": "stub",
                "model": "stub-model",
            },
        )
        self.assertEqual(len(provider.received_messages), 2)

    def test_chat_validation_and_provider_outage_isolation(self):
        provider = _StubProvider(available=False, fail=True)
        client = TestClient(create_app(db_path=self.db_path, ai_provider=provider))

        blank = client.post("/chat", json={"message": "   "})
        self.assertEqual(blank.status_code, 400)

        outage = client.post("/chat", json={"message": "Hello?"})
        self.assertEqual(outage.status_code, 503)
        self.assertIn("unavailable", outage.json()["detail"].lower())

        # Unrelated endpoints remain healthy during AI outage.
        self.assertEqual(client.get("/health").status_code, 200)

    def test_chat_service_rejects_blank_message(self):
        service = ChatService(_StubProvider())
        with self.assertRaises(ValueError):
            service.chat("   ")


if __name__ == "__main__":
    unittest.main()
