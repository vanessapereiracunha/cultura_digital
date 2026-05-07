from __future__ import annotations

from functools import partial
from io import BytesIO

import anyio
from fastapi import APIRouter, Request
from fastapi.responses import StreamingResponse

from app.api.modules.lesson_plan.schemas import UpdateLessonPlanPayload, UpdateStatusPayload
from app.api.modules.lesson_plan.service import (
    delete_lesson_plan_data,
    get_lesson_plan_data,
    get_lesson_plan_pdf,
    set_lesson_plan_status_data,
    update_lesson_plan_data,
)
from app.api.modules.audit.service import try_create_audit_record
from app.api.response_utils import success_response
from app.api.router_helpers import get_requester_context
from app.api.modules.units_management.service import ensure_unit_access
from app.db.materials_persistence import MaterialsPersistence
from app.domain.errors import NotFoundError
from app.models.lesson_plan import LessonPlanRequest
from app.services.material_jobs import MaterialJobService

lesson_plan_router = APIRouter()


def _ensure_lesson_plan_access(requester: dict, plan_id: str) -> None:
    row = MaterialsPersistence.get_lesson_plan_by_id(plan_id)
    if not row:
        raise NotFoundError("Plano de aula não encontrado")

    unit_id = row.get("unidade_id")
    if not isinstance(unit_id, str) or not unit_id.strip():
        raise NotFoundError("Plano de aula sem vínculo de unidade")

    ensure_unit_access(requester, unit_id)


@lesson_plan_router.post("/lesson-plan")
async def generate_lesson_plan(request: LessonPlanRequest, http_request: Request):
    request_id = getattr(http_request.state, "request_id", "unknown")
    requester = get_requester_context(http_request)

    job = MaterialJobService.enqueue(
        professor_id=str(requester["id"]),
        material_type="lesson_plan",
        payload=request.model_dump(),
    )

    return success_response(data=job.model_dump(), status_code=202, request_id=request_id)


@lesson_plan_router.get("/lesson-plan/{unit_id}")
async def get_lesson_plan(unit_id: str, http_request: Request):
    requester = get_requester_context(http_request)
    request_id = getattr(http_request.state, "request_id", "unknown")
    ensure_unit_access(requester, unit_id)
    data = get_lesson_plan_data(unit_id)
    return success_response(data=data, status_code=200, request_id=request_id)


@lesson_plan_router.put("/lesson-plan/{plan_id}")
async def update_lesson_plan(plan_id: str, payload: UpdateLessonPlanPayload, http_request: Request):
    requester = get_requester_context(http_request)
    request_id = getattr(http_request.state, "request_id", "unknown")
    _ensure_lesson_plan_access(requester, plan_id)
    current = MaterialsPersistence.get_lesson_plan_by_id(plan_id)
    data = update_lesson_plan_data(plan_id, payload)

    try_create_audit_record(
        user_id=str(requester["id"]),
        profile=str(requester.get("profile") or "professor"),
        action="UPDATE_LESSON_PLAN",
        entity="PLANO_AULA",
        entity_id=plan_id,
        details={
            "planId": plan_id,
            "title": data.get("conteudo", {}).get("titulo"),
            "previousTitle": current.get("titulo") if isinstance(current, dict) else None,
            "status": data.get("status"),
        },
    )
    return success_response(data=data, status_code=200, request_id=request_id)


@lesson_plan_router.delete("/lesson-plan/{plan_id}")
async def delete_lesson_plan(plan_id: str, http_request: Request):
    requester = get_requester_context(http_request)
    request_id = getattr(http_request.state, "request_id", "unknown")
    _ensure_lesson_plan_access(requester, plan_id)
    current = MaterialsPersistence.get_lesson_plan_by_id(plan_id)
    data = delete_lesson_plan_data(plan_id)
    try_create_audit_record(
        user_id=str(requester["id"]),
        profile=str(requester.get("profile") or "professor"),
        action="DELETE_LESSON_PLAN",
        entity="PLANO_AULA",
        entity_id=plan_id,
        details={
            "planId": plan_id,
            "title": current.get("titulo") if isinstance(current, dict) else None,
            "status": current.get("status") if isinstance(current, dict) else None,
        },
    )
    return success_response(data=data, status_code=200, request_id=request_id)


@lesson_plan_router.patch("/lesson-plan/{plan_id}/status")
async def set_lesson_plan_status(plan_id: str, payload: UpdateStatusPayload, http_request: Request):
    requester = get_requester_context(http_request)
    request_id = getattr(http_request.state, "request_id", "unknown")
    _ensure_lesson_plan_access(requester, plan_id)
    data = set_lesson_plan_status_data(plan_id, payload.status)
    return success_response(data=data, status_code=200, request_id=request_id)


@lesson_plan_router.get("/lesson-plan/{plan_id}/download")
async def download_lesson_plan(plan_id: str, http_request: Request):
    requester = get_requester_context(http_request)
    _ensure_lesson_plan_access(requester, plan_id)
    pdf_bytes, filename, renderer = await anyio.to_thread.run_sync(
        partial(get_lesson_plan_pdf, plan_id, requester_municipality_id=requester.get("municipalityId"))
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
