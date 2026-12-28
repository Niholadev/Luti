from app.core.settings import SettingsRepository


ADAPTATIONS_SETTING_KEY = "behaviour.adaptations"
QUIET_MODE_SETTING_KEY = "behaviour.quiet_mode"
PROACTIVE_SETTING_KEY = "behaviour.proactive_enabled"

CORE_PERSONALITY = {
    "warmth": 0.85,
    "curiosity": 0.75,
    "calmness": 0.7,
    "playfulness": 0.65,
}

MAX_ADAPTATION_STEP = 0.1
MIN_ADAPTATION = -1.0
MAX_ADAPTATION = 1.0


class PersonalityService:

    def __init__(self, settings_repository: SettingsRepository):
        self.settings = settings_repository

    def get_core_traits(self) -> dict[str, float]:
        return dict(CORE_PERSONALITY)

    def get_adaptations(self) -> dict[str, float]:
        stored = self.settings.get(ADAPTATIONS_SETTING_KEY, default={})
        if not isinstance(stored, dict):
            return {}
        return {
            str(key): float(value)
            for key, value in stored.items()
            if isinstance(value, (int, float))
        }

    def adapt(self, trait: str, delta: float) -> dict[str, float]:
        normalized_trait = trait.strip().lower()
        if normalized_trait not in CORE_PERSONALITY:
            raise ValueError(f"Unknown personality trait '{trait}'.")

        bounded_step = max(-MAX_ADAPTATION_STEP, min(MAX_ADAPTATION_STEP, delta))
        adaptations = self.get_adaptations()
        current = adaptations.get(normalized_trait, 0.0)
        updated = max(
            MIN_ADAPTATION,
            min(MAX_ADAPTATION, round(current + bounded_step, 4)),
        )
        adaptations[normalized_trait] = updated
        self.settings.set(ADAPTATIONS_SETTING_KEY, adaptations)
        return adaptations

    def reset_adaptations(self):
        self.settings.delete(ADAPTATIONS_SETTING_KEY)

    def is_quiet_mode(self) -> bool:
        return bool(self.settings.get(QUIET_MODE_SETTING_KEY, default=False))

    def set_quiet_mode(self, enabled: bool):
        self.settings.set(QUIET_MODE_SETTING_KEY, bool(enabled))

    def is_proactive_enabled(self) -> bool:
        return bool(self.settings.get(PROACTIVE_SETTING_KEY, default=True))

    def get_profile(self) -> dict:
        return {
            "core_traits": self.get_core_traits(),
            "adaptations": self.get_adaptations(),
            "quiet_mode": self.is_quiet_mode(),
            "proactive_enabled": self.is_proactive_enabled(),
        }
