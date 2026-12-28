from typing import Any

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel

from app.core.settings import SettingsRepository
from app.database.connection import get_connection


router = APIRouter(prefix="/settings", tags=["settings"])

_MISSING = object()


class SettingValueUpdate(BaseModel):
    value: Any


@router.get("")
def list_settings(request: Request):
    connection = get_connection(request.app.state.db_path)

    try:
        repository = SettingsRepository(connection)
        return repository.get_all()
    finally:
        connection.close()


@router.get("/{key}")
def get_setting(key: str, request: Request):
    connection = get_connection(request.app.state.db_path)

    try:
        repository = SettingsRepository(connection)
        value = repository.get(key, default=_MISSING)

        if value is _MISSING:
            raise HTTPException(
                status_code=404,
                detail=f"Setting '{key}' not found.",
            )

        return {"key": key, "value": value}
    finally:
        connection.close()


@router.put("/{key}")
def set_setting(key: str, body: SettingValueUpdate, request: Request):
    connection = get_connection(request.app.state.db_path)

    try:
        repository = SettingsRepository(connection)

        try:
            repository.set(key, body.value)
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

        return {"key": key.strip(), "value": body.value}
    finally:
        connection.close()


@router.delete("/{key}")
def delete_setting(key: str, request: Request):
    connection = get_connection(request.app.state.db_path)

    try:
        repository = SettingsRepository(connection)
        deleted = repository.delete(key)

        if not deleted:
            raise HTTPException(
                status_code=404,
                detail=f"Setting '{key}' not found.",
            )

        return {"deleted": key}
    finally:
        connection.close()
