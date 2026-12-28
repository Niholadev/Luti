from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel

from app.behaviour.engine import BehaviourEngine, BehaviourEventType
from app.behaviour.personality import PersonalityService
from app.core.settings import SettingsRepository
from app.database.connection import get_connection


router = APIRouter(prefix="/behaviour", tags=["behaviour"])


class BehaviourEventRequest(BaseModel):
    event: BehaviourEventType


class QuietModeRequest(BaseModel):
    enabled: bool


class AdaptationRequest(BaseModel):
    trait: str
    delta: float


@router.get("/status")
def behaviour_status(request: Request):
    connection = get_connection(request.app.state.db_path)

    try:
        profile = PersonalityService(SettingsRepository(connection)).get_profile()
        profile["character_state"] = request.app.state.character_state
        return profile
    finally:
        connection.close()


@router.post("/event")
async def handle_behaviour_event(body: BehaviourEventRequest, request: Request):
    connection = get_connection(request.app.state.db_path)

    try:
        engine = BehaviourEngine(
            PersonalityService(SettingsRepository(connection))
        )
        decision = engine.evaluate(body.event)
    finally:
        connection.close()

    if decision.animation_state != request.app.state.character_state:
        request.app.state.character_state = decision.animation_state
        await request.app.state.ws_manager.broadcast_json(
            {
                "type": "animation",
                "state": decision.animation_state,
            }
        )

    return {
        "event": body.event,
        "animation_state": decision.animation_state,
        "allow_proactive": decision.allow_proactive,
        "reason": decision.reason,
    }


@router.post("/quiet-mode")
def set_quiet_mode(body: QuietModeRequest, request: Request):
    connection = get_connection(request.app.state.db_path)

    try:
        personality = PersonalityService(SettingsRepository(connection))
        personality.set_quiet_mode(body.enabled)
        return {"quiet_mode": personality.is_quiet_mode()}
    finally:
        connection.close()


@router.post("/adapt")
def adapt_trait(body: AdaptationRequest, request: Request):
    connection = get_connection(request.app.state.db_path)

    try:
        personality = PersonalityService(SettingsRepository(connection))
        try:
            adaptations = personality.adapt(body.trait, body.delta)
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc
        return {"adaptations": adaptations}
    finally:
        connection.close()


@router.post("/reset-adaptations")
def reset_adaptations(request: Request):
    connection = get_connection(request.app.state.db_path)

    try:
        personality = PersonalityService(SettingsRepository(connection))
        personality.reset_adaptations()
        return {"adaptations": personality.get_adaptations()}
    finally:
        connection.close()
