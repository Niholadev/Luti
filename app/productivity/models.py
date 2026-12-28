
from dataclasses import dataclass, field
from datetime import datetime, timezone
from enum import Enum
from uuid import uuid4

class TaskStatus(Enum):
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    CANCELLED = "cancelled"

class TaskPriority(Enum):
    LOW = "low"
    NORMAL = "normal"
    HIGH = "high"

@dataclass
class Task:
    title: str
    description: str = ""

    id: str = field(default_factory=lambda: str(uuid4()))

    status: TaskStatus = TaskStatus.PENDING
    priority: TaskPriority = TaskPriority.NORMAL

    due_at: datetime | None = None
    project_id: str | None = None

    created_at: datetime = field(
        default_factory=lambda: datetime.now(timezone.utc)
    )

    updated_at: datetime = field(
        default_factory=lambda: datetime.now(timezone.utc)
    )

    completed_at: datetime | None = None

    def __post_init__(self):
        self.title = self.title.strip()

        if not self.title:
            raise ValueError("Task title cannot be empty.")


class ProjectStatus(Enum):
    ACTIVE = "active"
    COMPLETED = "completed"
    ARCHIVED = "archived"


@dataclass
class Project:
    name: str
    objective: str = ""
    progress_note: str = ""

    id: str = field(default_factory=lambda: str(uuid4()))

    status: ProjectStatus = ProjectStatus.ACTIVE

    created_at: datetime = field(
        default_factory=lambda: datetime.now(timezone.utc)
    )

    updated_at: datetime = field(
        default_factory=lambda: datetime.now(timezone.utc)
    )

    def __post_init__(self):
        self.name = self.name.strip()

        if not self.name:
            raise ValueError("Project name cannot be empty.")


@dataclass
class ProjectDecision:
    project_id: str
    decision: str

    id: str = field(default_factory=lambda: str(uuid4()))

    created_at: datetime = field(
        default_factory=lambda: datetime.now(timezone.utc)
    )

    def __post_init__(self):
        self.project_id = self.project_id.strip()
        self.decision = self.decision.strip()

        if not self.project_id:
            raise ValueError("Project decision requires a project_id.")

        if not self.decision:
            raise ValueError("Project decision cannot be empty.")


class ReminderStatus(Enum):
    PENDING = "pending"
    TRIGGERED = "triggered"
    DISMISSED = "dismissed"


def _normalize_to_utc(value: datetime) -> datetime:
    if value.tzinfo is None:
        return value.replace(tzinfo=timezone.utc)
    return value.astimezone(timezone.utc)


@dataclass
class Reminder:
    title: str
    remind_at: datetime
    message: str = ""
    task_id: str | None = None

    id: str = field(default_factory=lambda: str(uuid4()))

    status: ReminderStatus = ReminderStatus.PENDING

    created_at: datetime = field(
        default_factory=lambda: datetime.now(timezone.utc)
    )

    updated_at: datetime = field(
        default_factory=lambda: datetime.now(timezone.utc)
    )

    triggered_at: datetime | None = None

    def __post_init__(self):
        self.title = self.title.strip()

        if not self.title:
            raise ValueError("Reminder title cannot be empty.")

        self.remind_at = _normalize_to_utc(self.remind_at)