from datetime import datetime, timezone
import sqlite3

from fastapi import APIRouter, HTTPException, Request, status
from pydantic import BaseModel

from app.database.connection import get_connection
from app.productivity.models import (
    Reminder,
    ReminderStatus,
    _normalize_to_utc,
)
from app.productivity.reminder_repository import ReminderRepository


router = APIRouter(prefix="/reminders", tags=["reminders"])


class ReminderCreate(BaseModel):
    title: str
    remind_at: datetime
    message: str = ""
    task_id: str | None = None


class ReminderUpdate(BaseModel):
    title: str | None = None
    message: str | None = None
    remind_at: datetime | None = None
    status: ReminderStatus | None = None
    task_id: str | None = None


def _serialize_reminder(reminder: Reminder) -> dict:
    return {
        "id": reminder.id,
        "title": reminder.title,
        "message": reminder.message,
        "remind_at": reminder.remind_at.isoformat(),
        "status": reminder.status.value,
        "task_id": reminder.task_id,
        "created_at": reminder.created_at.isoformat(),
        "updated_at": reminder.updated_at.isoformat(),
        "triggered_at": (
            reminder.triggered_at.isoformat()
            if reminder.triggered_at
            else None
        ),
    }


@router.get("")
def list_reminders(request: Request, due: bool = False):
    connection = get_connection(request.app.state.db_path)

    try:
        repository = ReminderRepository(connection)
        reminders = repository.get_due() if due else repository.get_all()
        return [_serialize_reminder(reminder) for reminder in reminders]
    finally:
        connection.close()


@router.get("/{reminder_id}")
def get_reminder(reminder_id: str, request: Request):
    connection = get_connection(request.app.state.db_path)

    try:
        reminder = ReminderRepository(connection).get_by_id(reminder_id)

        if reminder is None:
            raise HTTPException(
                status_code=404,
                detail=f"Reminder '{reminder_id}' not found.",
            )

        return _serialize_reminder(reminder)
    finally:
        connection.close()


@router.post("", status_code=status.HTTP_201_CREATED)
def create_reminder(body: ReminderCreate, request: Request):
    try:
        reminder = Reminder(
            title=body.title,
            remind_at=body.remind_at,
            message=body.message,
            task_id=body.task_id,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    connection = get_connection(request.app.state.db_path)

    try:
        try:
            ReminderRepository(connection).add(reminder)
        except sqlite3.IntegrityError as exc:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid task_id '{body.task_id}'.",
            ) from exc

        return _serialize_reminder(reminder)
    finally:
        connection.close()


@router.patch("/{reminder_id}")
def update_reminder(reminder_id: str, body: ReminderUpdate, request: Request):
    connection = get_connection(request.app.state.db_path)

    try:
        repository = ReminderRepository(connection)
        reminder = repository.get_by_id(reminder_id)

        if reminder is None:
            raise HTTPException(
                status_code=404,
                detail=f"Reminder '{reminder_id}' not found.",
            )

        fields = body.model_fields_set

        if "title" in fields:
            cleaned_title = body.title.strip() if body.title is not None else ""
            if not cleaned_title:
                raise HTTPException(
                    status_code=400,
                    detail="Reminder title cannot be empty.",
                )
            reminder.title = cleaned_title

        if "message" in fields and body.message is not None:
            reminder.message = body.message

        if "remind_at" in fields and body.remind_at is not None:
            reminder.remind_at = _normalize_to_utc(body.remind_at)

        if "task_id" in fields:
            reminder.task_id = body.task_id

        if "status" in fields and body.status is not None:
            reminder.status = body.status
            if body.status == ReminderStatus.TRIGGERED:
                if reminder.triggered_at is None:
                    reminder.triggered_at = datetime.now(timezone.utc)
            elif body.status == ReminderStatus.PENDING:
                reminder.triggered_at = None

        try:
            repository.update(reminder)
        except sqlite3.IntegrityError as exc:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid task_id '{body.task_id}'.",
            ) from exc

        return _serialize_reminder(reminder)
    finally:
        connection.close()


@router.delete("/{reminder_id}")
def delete_reminder(reminder_id: str, request: Request):
    connection = get_connection(request.app.state.db_path)

    try:
        deleted = ReminderRepository(connection).delete(reminder_id)

        if not deleted:
            raise HTTPException(
                status_code=404,
                detail=f"Reminder '{reminder_id}' not found.",
            )

        return {"deleted": reminder_id}
    finally:
        connection.close()
