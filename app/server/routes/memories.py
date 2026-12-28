from fastapi import APIRouter, HTTPException, Request, status
from pydantic import BaseModel

from app.database.connection import get_connection
from app.memory.models import MemoryRecord
from app.memory.repository import MemoryRepository


router = APIRouter(prefix="/memories", tags=["memories"])


class MemoryCreate(BaseModel):
    content: str
    category: str = "general"
    source: str = "user"
    reason: str = ""
    is_sensitive: bool = False
    permission_granted: bool | None = None


class MemoryUpdate(BaseModel):
    content: str | None = None
    category: str | None = None
    reason: str | None = None
    is_sensitive: bool | None = None
    permission_granted: bool | None = None


def _serialize_memory(record: MemoryRecord) -> dict:
    return {
        "id": record.id,
        "content": record.content,
        "category": record.category,
        "source": record.source,
        "reason": record.reason,
        "is_sensitive": record.is_sensitive,
        "permission_granted": bool(record.permission_granted),
        "created_at": record.created_at.isoformat(),
        "updated_at": record.updated_at.isoformat(),
    }


@router.get("")
def list_memories(
    request: Request,
    q: str | None = None,
    category: str | None = None,
    approved_only: bool = False,
):
    connection = get_connection(request.app.state.db_path)

    try:
        records = MemoryRepository(connection).search(
            query=q,
            category=category,
            approved_only=approved_only,
        )
        return [_serialize_memory(record) for record in records]
    finally:
        connection.close()


@router.get("/{memory_id}")
def get_memory(memory_id: str, request: Request):
    connection = get_connection(request.app.state.db_path)

    try:
        record = MemoryRepository(connection).get_by_id(memory_id)

        if record is None:
            raise HTTPException(
                status_code=404,
                detail=f"Memory '{memory_id}' not found.",
            )

        return _serialize_memory(record)
    finally:
        connection.close()


@router.post("", status_code=status.HTTP_201_CREATED)
def create_memory(body: MemoryCreate, request: Request):
    try:
        record = MemoryRecord(
            content=body.content,
            category=body.category,
            source=body.source,
            reason=body.reason,
            is_sensitive=body.is_sensitive,
            permission_granted=body.permission_granted,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    connection = get_connection(request.app.state.db_path)

    try:
        MemoryRepository(connection).add(record)
        return _serialize_memory(record)
    finally:
        connection.close()


@router.patch("/{memory_id}")
def update_memory(memory_id: str, body: MemoryUpdate, request: Request):
    connection = get_connection(request.app.state.db_path)

    try:
        repository = MemoryRepository(connection)
        record = repository.get_by_id(memory_id)

        if record is None:
            raise HTTPException(
                status_code=404,
                detail=f"Memory '{memory_id}' not found.",
            )

        fields = body.model_fields_set

        if "content" in fields:
            cleaned_content = body.content.strip() if body.content is not None else ""
            if not cleaned_content:
                raise HTTPException(
                    status_code=400,
                    detail="Memory content cannot be empty.",
                )
            record.content = cleaned_content

        if "category" in fields and body.category is not None:
            record.category = body.category.strip() or "general"

        if "reason" in fields and body.reason is not None:
            record.reason = body.reason.strip()

        if "is_sensitive" in fields and body.is_sensitive is not None:
            record.is_sensitive = body.is_sensitive

        if "permission_granted" in fields and body.permission_granted is not None:
            record.permission_granted = body.permission_granted

        repository.update(record)
        return _serialize_memory(record)
    finally:
        connection.close()


@router.delete("/{memory_id}")
def delete_memory(memory_id: str, request: Request):
    connection = get_connection(request.app.state.db_path)

    try:
        deleted = MemoryRepository(connection).delete(memory_id)

        if not deleted:
            raise HTTPException(
                status_code=404,
                detail=f"Memory '{memory_id}' not found.",
            )

        return {"deleted": memory_id}
    finally:
        connection.close()


@router.delete("")
def clear_memories(request: Request):
    connection = get_connection(request.app.state.db_path)

    try:
        count = MemoryRepository(connection).clear_all()
        return {"cleared": count}
    finally:
        connection.close()
