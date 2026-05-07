from __future__ import annotations

from functools import partial
from io import BytesIO

import anyio
from fastapi import APIRouter, Request
from fastapi.responses import StreamingResponse

from app.api.modules.activity.schemas import UpdateActivityPayload, UpdateStatusPayload
from app.api.modules.activity.service import (
    delete_activity_data,
    get_activity_data,
    get_activity_pdf,
    set_activity_status_data,
    update_activity_data,
)
from app.api.modules.audit.service import try_create_audit_record
from app.api.response_utils import success_response
from app.api.router_helpers import get_requester_context
from app.api.modules.units_management.service import ensure_unit_access
from app.db.materials_persistence import MaterialsPersistence
from app.domain.errors import NotFoundError
from app.models.activity import ActivityRequest
from app.services.material_jobs import MaterialJobService

activity_router = APIRouter()


def _ensure_activity_access(requester: dict, activity_id: str) -> None:
    row = MaterialsPersistence.get_activity_by_id(activity_id)
    if not row:
        raise NotFoundError("Atividade não encontrada")

    unit_id = row.get("unidade_id")
    if not isinstance(unit_id, str) or not unit_id.strip():
        raise NotFoundError("Atividade sem vínculo de unidade")

    ensure_unit_access(requester, unit_id)


@activity_router.post("/generate")
async def generate_activity(request: ActivityRequest, http_request: Request):
    request_id = getattr(http_request.state, "request_id", "unknown")
    requester = get_requester_context(http_request)

    job = MaterialJobService.enqueue(
        professor_id=str(requester["id"]),
        material_type="activity",
        payload=request.model_dump(),
    )

    try_create_audit_record(
        user_id=str(requester["id"]),
        profile=str(requester.get("profile") or "professor"),
        action="GENERATE_ACTIVITY",
        entity="ATIVIDADE_AVALIATIVA",
        entity_id=None,
        details={
            "unitId": request.unitId,
            "unitName": request.unitName,
            "status": "enfileirada",
        },
    )

    return success_response(data=job.model_dump(), status_code=202, request_id=request_id)


@activity_router.get("/generate/{unit_id}")
async def get_activity(unit_id: str, http_request: Request):
    requester = get_requester_context(http_request)
    request_id = getattr(http_request.state, "request_id", "unknown")
    ensure_unit_access(requester, unit_id)
    data = get_activity_data(unit_id)
    return success_response(data=data, status_code=200, request_id=request_id)


@activity_router.put("/{activity_id}")
async def update_activity(activity_id: str, payload: UpdateActivityPayload, http_request: Request):
    requester = get_requester_context(http_request)
    request_id = getattr(http_request.state, "request_id", "unknown")
    _ensure_activity_access(requester, activity_id)
    current = MaterialsPersistence.get_activity_by_id(activity_id)
    data = update_activity_data(activity_id, payload)

    try_create_audit_record(
        user_id=str(requester["id"]),
        profile=str(requester.get("profile") or "professor"),
        action="UPDATE_ACTIVITY",
        entity="ATIVIDADE_AVALIATIVA",
        entity_id=activity_id,
        details={
            "activityId": activity_id,
            "title": data.get("content", {}).get("title"),
            "previousTitle": current.get("titulo") if isinstance(current, dict) else None,
            "status": data.get("status"),
        },
    )
    return success_response(data=data, status_code=200, request_id=request_id)


@activity_router.delete("/{activity_id}")
async def delete_activity(activity_id: str, http_request: Request):
    requester = get_requester_context(http_request)
    request_id = getattr(http_request.state, "request_id", "unknown")
    _ensure_activity_access(requester, activity_id)
    current = MaterialsPersistence.get_activity_by_id(activity_id)
    data = delete_activity_data(activity_id)

    try_create_audit_record(
        user_id=str(requester["id"]),
        profile=str(requester.get("profile") or "professor"),
        action="DELETE_ACTIVITY",
        entity="ATIVIDADE_AVALIATIVA",
        entity_id=activity_id,
        details={
            "activityId": activity_id,
            "title": current.get("titulo") if isinstance(current, dict) else None,
            "status": current.get("status") if isinstance(current, dict) else None,
        },
    )
    return success_response(data=data, status_code=200, request_id=request_id)


@activity_router.patch("/{activity_id}/status")
async def set_activity_status(activity_id: str, payload: UpdateStatusPayload, http_request: Request):
    requester = get_requester_context(http_request)
    request_id = getattr(http_request.state, "request_id", "unknown")
    _ensure_activity_access(requester, activity_id)
    data = set_activity_status_data(activity_id, payload.status)
    return success_response(data=data, status_code=200, request_id=request_id)


@activity_router.get("/{activity_id}/download")
async def download_activity(activity_id: str, http_request: Request):
    requester = get_requester_context(http_request)
    _ensure_activity_access(requester, activity_id)
    pdf_bytes, filename, renderer = await anyio.to_thread.run_sync(
        partial(get_activity_pdf, activity_id, requester_municipality_id=requester.get("municipalityId"))
    )
    return StreamingResponse(
        BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="{filename}"',
            "Cache-Control": "no-store",
            "Pragma": "no-cache",
            "X-PDF-Renderer": renderer,
        },
    )
