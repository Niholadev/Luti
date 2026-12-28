from abc import ABC, abstractmethod
from dataclasses import dataclass
from typing import Literal


MessageRole = Literal["system", "user", "assistant"]


class AIProviderError(RuntimeError):
    """Raised when an AI provider fails or is unreachable."""


@dataclass
class ChatMessage:
    role: MessageRole
    content: str

    def __post_init__(self):
        self.content = self.content.strip()

        if not self.content:
            raise ValueError("Chat message content cannot be empty.")


@dataclass
class AIResponse:
    content: str
    provider: str
    model: str


class AIProvider(ABC):

    @property
    @abstractmethod
    def name(self) -> str:
        """Short identifier for this provider (e.g. 'ollama')."""

    @property
    @abstractmethod
    def default_model(self) -> str:
        """Configured default model name."""

    @abstractmethod
    def is_available(self) -> bool:
        """Return True if the provider is reachable without raising."""

    @abstractmethod
    def generate(
        self,
        messages: list[ChatMessage],
        model: str | None = None,
    ) -> AIResponse:
        """Generate an assistant reply for the supplied conversation messages."""
