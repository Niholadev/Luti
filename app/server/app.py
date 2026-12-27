import json

from fastapi import FastAPI, WebSocket, WebSocketDisconnect

from app.core.config import AppConfig
from app.core.logger import setup_logger
from app.server.ws_manager import ConnectionManager


def create_app():
    app = FastAPI(
        title=AppConfig.APP_NAME,
        version=AppConfig.VERSION,
        description=AppConfig.DESCRIPTION,
    )

    logger = setup_logger()
    ws_manager = ConnectionManager()

    app.state.logger = logger
    app.state.ws_manager = ws_manager

    @app.get("/health")
    async def health():
        return {
            "status": "ok",
            "app": AppConfig.APP_NAME,
            "version": AppConfig.VERSION,
        }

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
