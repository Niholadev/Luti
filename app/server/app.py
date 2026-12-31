import json
from typing import Literal

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from app.ai.ollama_provider import (
    DEFAULT_OLLAMA_MODEL,
    DEFAULT_OLLAMA_URL,
    OllamaProvider,
)
from app.core.config import AppConfig
from app.core.logger import setup_logger
from app.core.settings import SettingsRepository
from app.database.connection import get_connection, initialize_database
from app.server.routes.behaviour import router as behaviour_router
from app.server.routes.chat import router as chat_router
from app.server.routes.memories import router as memories_router
from app.server.routes.projects import router as projects_router
from app.server.routes.reminders import router as reminders_router
from app.server.routes.settings import router as settings_router
from app.server.routes.tasks import router as tasks_router
from app.server.ws_manager import ConnectionManager


CharacterState = Literal["idle", "happy", "sleeping"]


class CharacterStateUpdate(BaseModel):
    state: CharacterState


def _build_default_ai_provider(db_path):
    connection = get_connection(db_path)

    try:
        settings = SettingsRepository(connection)
        base_url = settings.get("ai.ollama.base_url", DEFAULT_OLLAMA_URL)
        model = settings.get("ai.ollama.model", DEFAULT_OLLAMA_MODEL)
    finally:
        connection.close()

    return OllamaProvider(base_url=base_url, default_model=model)


def create_app(db_path=None, ai_provider=None):
    initialize_database(db_path)

    app = FastAPI(
        title=AppConfig.APP_NAME,
        version=AppConfig.VERSION,
        description=AppConfig.DESCRIPTION,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=[
            "http://localhost:5173",
            "http://127.0.0.1:5173",
        ],
        allow_credentials=False,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    logger = setup_logger()
    ws_manager = ConnectionManager()

    app.state.db_path = db_path
    app.state.logger = logger
    app.state.ws_manager = ws_manager
    app.state.character_state = "idle"
    app.state.ai_provider = (
        ai_provider
        if ai_provider is not None
        else _build_default_ai_provider(db_path)
    )

    app.include_router(settings_router)
    app.include_router(projects_router)
    app.include_router(tasks_router)
    app.include_router(reminders_router)
    app.include_router(memories_router)
    app.include_router(behaviour_router)
    app.include_router(chat_router)

    @app.get("/")
    async def root():
        return {
            "app": AppConfig.APP_NAME,
            "version": AppConfig.VERSION,
            "status": "ok",
            "health": "/health",
            "docs": "/docs",
            "websocket": "/ws",
        }

    @app.get("/health")
    async def health():
        return {
            "status": "ok",
            "app": AppConfig.APP_NAME,
            "version": AppConfig.VERSION,
        }

    @app.get("/character/state")
    async def get_character_state():
        return {"state": app.state.character_state}

    @app.post("/character/state")
    async def set_character_state(update: CharacterStateUpdate):
        app.state.character_state = update.state
        logger.info("Character state changed to: %s", update.state)

        await ws_manager.broadcast_json(
            {
                "type": "animation",
                "state": update.state,
            }
        )

        return {"state": update.state}

    @app.websocket("/ws")
    async def websocket_endpoint(websocket: WebSocket):
        await ws_manager.connect(websocket)
        logger.info("WebSocket client connected (%d active).", len(ws_manager.active_connections))

        try:
            await websocket.send_json(
                {
                    "type": "connected",
                    "app": AppConfig.APP_NAME,
                    "version": AppConfig.VERSION,
                    "state": app.state.character_state,
                }
            )

            while True:
                raw_message = await websocket.receive_text()

                try:
                    payload = json.loads(raw_message)
                except json.JSONDecodeError:
                    await websocket.send_json(
                        {
                            "type": "error",
                            "message": "Invalid JSON message.",
                        }
                    )
                    continue

                if not isinstance(payload, dict):
                    await websocket.send_json(
                        {
                            "type": "error",
                            "message": "Message must be a JSON object.",
                        }
                    )
                    continue

                await websocket.send_json(
                    {
                        "type": "ack",
                        "received": payload,
                    }
                )

        except WebSocketDisconnect:
            logger.info("WebSocket client disconnected.")
        finally:
            ws_manager.disconnect(websocket)

    return app


app = create_app()
