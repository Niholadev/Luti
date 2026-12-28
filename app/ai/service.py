from app.ai.provider import AIProvider, AIResponse, ChatMessage


class ChatService:

    def __init__(self, provider: AIProvider):
        self.provider = provider

    def get_status(self) -> dict:
        return {
            "provider": self.provider.name,
            "model": self.provider.default_model,
            "available": self.provider.is_available(),
            "cloud_enabled": False,
        }

    def chat(
        self,
        message: str,
        history: list[ChatMessage] | None = None,
        model: str | None = None,
    ) -> AIResponse:
        user_message = ChatMessage(role="user", content=message)
        conversation = list(history or [])
        conversation.append(user_message)

        return self.provider.generate(conversation, model=model)
