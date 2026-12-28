import httpx

from app.ai.provider import (
    AIProvider,
    AIProviderError,
    AIResponse,
    ChatMessage,
)


DEFAULT_OLLAMA_URL = "http://127.0.0.1:11434"
DEFAULT_OLLAMA_MODEL = "llama3.2"


class OllamaProvider(AIProvider):

    def __init__(
        self,
        base_url: str = DEFAULT_OLLAMA_URL,
        default_model: str = DEFAULT_OLLAMA_MODEL,
        timeout: float = 30.0,
        transport: httpx.BaseTransport | None = None,
    ):
        self.base_url = base_url.rstrip("/")
        self._default_model = default_model
        self.timeout = timeout
        self._transport = transport

    @property
    def name(self) -> str:
        return "ollama"

    @property
    def default_model(self) -> str:
        return self._default_model

    def _create_client(self, timeout: float | None = None) -> httpx.Client:
        return httpx.Client(
            base_url=self.base_url,
            timeout=self.timeout if timeout is None else timeout,
            transport=self._transport,
        )

    def is_available(self) -> bool:
        try:
            with self._create_client(timeout=2.0) as client:
                response = client.get("/api/tags")
                return response.status_code == 200
        except httpx.HTTPError:
            return False

    def generate(
        self,
        messages: list[ChatMessage],
        model: str | None = None,
    ) -> AIResponse:
        selected_model = (model or self._default_model).strip()
        if not selected_model:
            raise AIProviderError("No AI model configured.")

        payload = {
            "model": selected_model,
            "messages": [
                {"role": message.role, "content": message.content}
                for message in messages
            ],
            "stream": False,
        }

        try:
            with self._create_client() as client:
                response = client.post("/api/chat", json=payload)
                response.raise_for_status()
                data = response.json()
        except httpx.HTTPError as exc:
            raise AIProviderError(
                f"Ollama request failed: {exc}"
            ) from exc
        except ValueError as exc:
            raise AIProviderError(
                "Ollama returned invalid JSON."
            ) from exc

        content = (data.get("message") or {}).get("content", "").strip()
        if not content:
            raise AIProviderError("Ollama returned an empty response.")

        return AIResponse(
            content=content,
            provider=self.name,
            model=data.get("model", selected_model),
        )
