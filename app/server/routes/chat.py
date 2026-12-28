from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel

from app.ai.provider import (
    AIProviderError,
    ChatMessage,
    MessageRole,
)
from app.ai.service import ChatService


router = APIRouter(tags=["ai"])


class ChatHistoryItem(BaseModel):
    role: MessageRole
    content: str


class ChatRequest(BaseModel):
    message: str
    history: list[ChatHistoryItem] = []
    model: str | None = None


@router.get("/ai/status")
def ai_status(request: Request):
    service = ChatService(request.app.state.ai_provider)
    return service.get_status()


@router.post("/chat")
def chat(body: ChatRequest, request: Request):
    service = ChatService(request.app.state.ai_provider)

    try:
        history = [
            ChatMessage(role=item.role, content=item.content)
            for item in body.history
        ]
        reply = service.chat(
            message=body.message,
            history=history,
            model=body.model,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except AIProviderError as exc:
        request.app.state.logger.warning("AI request failed: %s", exc)
        raise HTTPException(
            status_code=503,
            detail=(
                "Luti's AI is currently unavailable. "
                "Tasks, projects, reminders, and settings still work."
            ),
        ) from exc

    return {
        "reply": reply.content,
        "provider": reply.provider,
        "model": reply.model,
    }
