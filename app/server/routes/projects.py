from fastapi import APIRouter, HTTPException, Request, status
from pydantic import BaseModel

from app.database.connection import get_connection
from app.productivity.models import (
    Project,
    ProjectDecision,
    ProjectStatus,
)
from app.productivity.project_repository import ProjectRepository
from app.productivity.repository import TaskRepository
from app.server.routes.tasks import _serialize_task


router = APIRouter(prefix="/projects", tags=["projects"])


class ProjectCreate(BaseModel):
    name: str
    objective: str = ""
    progress_note: str = ""
    status: ProjectStatus = ProjectStatus.ACTIVE


class ProjectUpdate(BaseModel):
    name: str | None = None
    objective: str | None = None
    progress_note: str | None = None
    status: ProjectStatus | None = None


class DecisionCreate(BaseModel):
    decision: str


def _serialize_project(project: Project) -> dict:
    return {
        "id": project.id,
        "name": project.name,
        "objective": project.objective,
        "status": project.status.value,
        "progress_note": project.progress_note,
        "created_at": project.created_at.isoformat(),
        "updated_at": project.updated_at.isoformat(),
    }


def _serialize_decision(decision: ProjectDecision) -> dict:
    return {
        "id": decision.id,
        "project_id": decision.project_id,
        "decision": decision.decision,
        "created_at": decision.created_at.isoformat(),
    }


@router.get("")
def list_projects(request: Request):
    connection = get_connection(request.app.state.db_path)

    try:
        repository = ProjectRepository(connection)
        return [_serialize_project(project) for project in repository.get_all()]
    finally:
        connection.close()


@router.get("/{project_id}")
def get_project(project_id: str, request: Request):
    connection = get_connection(request.app.state.db_path)

    try:
        repository = ProjectRepository(connection)
        project = repository.get_by_id(project_id)

        if project is None:
            raise HTTPException(
                status_code=404,
                detail=f"Project '{project_id}' not found.",
            )

        return _serialize_project(project)
    finally:
        connection.close()


@router.post("", status_code=status.HTTP_201_CREATED)
def create_project(body: ProjectCreate, request: Request):
    try:
        project = Project(
            name=body.name,
            objective=body.objective,
            progress_note=body.progress_note,
            status=body.status,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    connection = get_connection(request.app.state.db_path)

    try:
        ProjectRepository(connection).add(project)
        return _serialize_project(project)
    finally:
        connection.close()


@router.patch("/{project_id}")
def update_project(project_id: str, body: ProjectUpdate, request: Request):
    connection = get_connection(request.app.state.db_path)

    try:
        repository = ProjectRepository(connection)
        project = repository.get_by_id(project_id)

        if project is None:
            raise HTTPException(
                status_code=404,
                detail=f"Project '{project_id}' not found.",
            )

        fields = body.model_fields_set

        if "name" in fields:
            cleaned_name = body.name.strip() if body.name is not None else ""
            if not cleaned_name:
                raise HTTPException(
                    status_code=400,
                    detail="Project name cannot be empty.",
                )
            project.name = cleaned_name

        if "objective" in fields and body.objective is not None:
            project.objective = body.objective

        if "progress_note" in fields and body.progress_note is not None:
            project.progress_note = body.progress_note

        if "status" in fields and body.status is not None:
            project.status = body.status

        repository.update(project)
        return _serialize_project(project)
    finally:
        connection.close()


@router.delete("/{project_id}")
def delete_project(project_id: str, request: Request):
    connection = get_connection(request.app.state.db_path)

    try:
        deleted = ProjectRepository(connection).delete(project_id)

        if not deleted:
            raise HTTPException(
                status_code=404,
                detail=f"Project '{project_id}' not found.",
            )

        return {"deleted": project_id}
    finally:
        connection.close()


@router.get("/{project_id}/decisions")
def list_project_decisions(project_id: str, request: Request):
    connection = get_connection(request.app.state.db_path)

    try:
        repository = ProjectRepository(connection)

        if repository.get_by_id(project_id) is None:
            raise HTTPException(
                status_code=404,
                detail=f"Project '{project_id}' not found.",
            )

        return [
            _serialize_decision(decision)
            for decision in repository.get_decisions(project_id)
        ]
    finally:
        connection.close()


@router.post(
    "/{project_id}/decisions",
    status_code=status.HTTP_201_CREATED,
)
def add_project_decision(
    project_id: str,
    body: DecisionCreate,
    request: Request,
):
    connection = get_connection(request.app.state.db_path)

    try:
        repository = ProjectRepository(connection)

        if repository.get_by_id(project_id) is None:
            raise HTTPException(
                status_code=404,
                detail=f"Project '{project_id}' not found.",
            )

        try:
            decision = ProjectDecision(
                project_id=project_id,
                decision=body.decision,
            )
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

        repository.add_decision(decision)
        return _serialize_decision(decision)
    finally:
        connection.close()


@router.get("/{project_id}/tasks")
def list_project_tasks(project_id: str, request: Request):
    connection = get_connection(request.app.state.db_path)

    try:
        if ProjectRepository(connection).get_by_id(project_id) is None:
            raise HTTPException(
                status_code=404,
                detail=f"Project '{project_id}' not found.",
            )

        tasks = TaskRepository(connection).get_by_project(project_id)
        return [_serialize_task(task) for task in tasks]
    finally:
        connection.close()
