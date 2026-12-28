from datetime import datetime, timezone
import sqlite3

from fastapi import APIRouter, HTTPException, Request, status
from pydantic import BaseModel

from app.database.connection import get_connection
from app.productivity.models import Task, TaskPriority, TaskStatus
from app.productivity.repository import TaskRepository


router = APIRouter(prefix="/tasks", tags=["tasks"])


class TaskCreate(BaseModel):
    title: str
    description: str = ""
    priority: TaskPriority = TaskPriority.NORMAL
    due_at: datetime | None = None
    project_id: str | None = None


class TaskUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    status: TaskStatus | None = None
    priority: TaskPriority | None = None
    due_at: datetime | None = None
    project_id: str | None = None


def _serialize_task(task: Task) -> dict:
    return {
        "id": task.id,
        "title": task.title,
        "description": task.description,
        "status": task.status.value,
        "priority": task.priority.value,
        "due_at": task.due_at.isoformat() if task.due_at else None,
        "project_id": task.project_id,
        "created_at": task.created_at.isoformat(),
        "updated_at": task.updated_at.isoformat(),
        "completed_at": (
            task.completed_at.isoformat() if task.completed_at else None
        ),
    }


@router.get("")
def list_tasks(request: Request, project_id: str | None = None):
    connection = get_connection(request.app.state.db_path)

    try:
        repository = TaskRepository(connection)
        tasks = (
            repository.get_by_project(project_id)
            if project_id is not None
            else repository.get_all()
        )
        return [_serialize_task(task) for task in tasks]
    finally:
        connection.close()


@router.get("/{task_id}")
def get_task(task_id: str, request: Request):
    connection = get_connection(request.app.state.db_path)

    try:
        repository = TaskRepository(connection)
        task = repository.get_by_id(task_id)

        if task is None:
            raise HTTPException(
                status_code=404,
                detail=f"Task '{task_id}' not found.",
            )

        return _serialize_task(task)
    finally:
        connection.close()


@router.post("", status_code=status.HTTP_201_CREATED)
def create_task(body: TaskCreate, request: Request):
    try:
        task = Task(
            title=body.title,
            description=body.description,
            priority=body.priority,
            due_at=body.due_at,
            project_id=body.project_id,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    connection = get_connection(request.app.state.db_path)

    try:
        repository = TaskRepository(connection)

        try:
            repository.add(task)
        except sqlite3.IntegrityError as exc:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid project_id '{body.project_id}'.",
            ) from exc

        return _serialize_task(task)
    finally:
        connection.close()


@router.patch("/{task_id}")
def update_task(task_id: str, body: TaskUpdate, request: Request):
    connection = get_connection(request.app.state.db_path)

    try:
        repository = TaskRepository(connection)
        task = repository.get_by_id(task_id)

        if task is None:
            raise HTTPException(
                status_code=404,
                detail=f"Task '{task_id}' not found.",
            )

        fields = body.model_fields_set

        if "title" in fields:
            cleaned_title = body.title.strip() if body.title is not None else ""
            if not cleaned_title:
                raise HTTPException(
                    status_code=400,
                    detail="Task title cannot be empty.",
                )
            task.title = cleaned_title

        if "description" in fields and body.description is not None:
            task.description = body.description

        if "priority" in fields and body.priority is not None:
            task.priority = body.priority

        if "due_at" in fields:
            task.due_at = body.due_at

        if "project_id" in fields:
            task.project_id = body.project_id

        if "status" in fields and body.status is not None:
            task.status = body.status
            if body.status == TaskStatus.COMPLETED:
                if task.completed_at is None:
                    task.completed_at = datetime.now(timezone.utc)
            else:
                task.completed_at = None

        try:
            repository.update(task)
        except sqlite3.IntegrityError as exc:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid project_id '{body.project_id}'.",
            ) from exc

        return _serialize_task(task)
    finally:
        connection.close()


@router.delete("/{task_id}")
def delete_task(task_id: str, request: Request):
    connection = get_connection(request.app.state.db_path)

    try:
        repository = TaskRepository(connection)
        deleted = repository.delete(task_id)

        if not deleted:
            raise HTTPException(
                status_code=404,
                detail=f"Task '{task_id}' not found.",
            )

        return {"deleted": task_id}
    finally:
        connection.close()
