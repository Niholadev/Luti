from dataclasses import dataclass
from typing import Literal

from app.behaviour.personality import PersonalityService


BehaviourEventType = Literal[
    "task_completed",
    "user_active",
    "user_idle",
    "reminder_due",
    "chat_reply",
]


@dataclass
class BehaviourDecision:
    animation_state: str
    allow_proactive: bool
    reason: str


class BehaviourEngine:

    def __init__(self, personality: PersonalityService):
        self.personality = personality

    def evaluate(self, event: BehaviourEventType) -> BehaviourDecision:
        quiet_mode = self.personality.is_quiet_mode()
        proactive_allowed = (
            not quiet_mode and self.personality.is_proactive_enabled()
        )

        if event == "task_completed":
            return BehaviourDecision(
                animation_state="happy",
                allow_proactive=proactive_allowed,
                reason="Celebrating a completed task.",
            )

        if event == "user_idle":
            return BehaviourDecision(
                animation_state="sleeping",
                allow_proactive=False,
                reason="Resting while the workspace is idle.",
            )

        if event == "reminder_due":
            return BehaviourDecision(
                animation_state="idle" if quiet_mode else "happy",
                allow_proactive=proactive_allowed,
                reason=(
                    "Reminder due suppressed by quiet mode."
                    if quiet_mode
                    else "A reminder is due."
                ),
            )

        if event == "chat_reply":
            return BehaviourDecision(
                animation_state="happy",
                allow_proactive=proactive_allowed,
                reason="Responding to a conversation.",
            )

        return BehaviourDecision(
            animation_state="idle",
            allow_proactive=proactive_allowed,
            reason="Attentive idle presence.",
        )
