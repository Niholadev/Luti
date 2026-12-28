from dataclasses import dataclass, field
from datetime import datetime, timezone
from uuid import uuid4


@dataclass
class MemoryRecord:
    content: str
    category: str = "general"
    source: str = "user"
    reason: str = ""
    is_sensitive: bool = False
    permission_granted: bool | None = None

    id: str = field(default_factory=lambda: str(uuid4()))

    created_at: datetime = field(
        default_factory=lambda: datetime.now(timezone.utc)
    )

    updated_at: datetime = field(
        default_factory=lambda: datetime.now(timezone.utc)
    )

    def __post_init__(self):
        self.content = self.content.strip()
        if not self.content:
            raise ValueError("Memory content cannot be empty.")

        self.category = self.category.strip() or "general"
        self.source = self.source.strip() or "user"
        self.reason = self.reason.strip()

        if self.permission_granted is None:
            self.permission_granted = not self.is_sensitive
