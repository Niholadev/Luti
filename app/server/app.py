import json
from typing import Literal

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from pydantic import BaseModel

from app.core.config import AppConfig
from app.core.logger import setup_logger
from app.database.connection import initialize_database
from app.server.routes.projects import router as projects_router
from app.server.routes.reminders import router as reminders_router
from app.server.routes.settings import router as settings_router
from app.server.routes.tasks import router as tasks_router
from app.server.ws_manager import ConnectionManager


CharacterState = Literal["idle", "happy", "sleeping"]


class CharacterStateUpdate(BaseModel):
    state: CharacterState


def create_app(db_path=None):
    initialize_database(db_path)

    app = FastAPI(
        title=AppConfig.APP_NAME,
        version=AppConfig.VERSION,
        description=AppConfig.DESCRIPTION,
    )

    logger = setup_logger()
    ws_manager = ConnectionManager()

    app.state.db_path = db_path
    app.state.logger = logger
    app.state.ws_manager = ws_manager
    app.state.character_state = "idle"

    app.include_router(settings_router)
    app.include_router(projects_router)
    app.include_router(tasks_router)
    app.include_router(reminders_router)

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
