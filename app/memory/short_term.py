from collections import deque

from app.ai.provider import ChatMessage, MessageRole


class ShortTermMemory:
    """In-memory conversation buffer, separate from persistent SQLite memory."""

    def __init__(self, max_messages: int = 20):
        if max_messages < 1:
            raise ValueError("max_messages must be at least 1.")

        self.max_messages = max_messages
        self._messages: deque[ChatMessage] = deque(maxlen=max_messages)

    def add_message(self, role: MessageRole, content: str) -> ChatMessage:
        message = ChatMessage(role=role, content=content)
        self._messages.append(message)
        return message

    def get_messages(self) -> list[ChatMessage]:
        return list(self._messages)

    def clear(self):
        self._messages.clear()
