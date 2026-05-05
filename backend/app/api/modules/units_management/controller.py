from __future__ import annotations

from datetime import datetime
from typing import Any

from fastapi import APIRouter, Query, Request

from app.api.response_utils import success_response
from app.api.router_helpers import (
    extract_response_data,
    extract_response_error,
    get_requester_context,
)
from app.db.supabase import supabase
from app.domain.errors import AppError
from app.api.modules.units_management.schemas import CreateUnitPayload, UpdateUnitPayload
from app.api.modules.units_management.service import (
    ensure_subject_access,
    ensure_unit_access,
    get_bncc_refs_by_unit_ids,
    get_status_by_unit,
    replace_unit_bncc_refs,
    suggest_units_for_subject,
)

units_management_router = APIRouter()


@units_management_router.get("")
async def list_units(
    http_request: Request,
    subjectId: str = Query(...),
    page: int = Query(default=1, ge=1),
    pageSize: int = Query(default=12, ge=1, le=100),
):
    requester = get_requester_context(http_request)
    request_id = getattr(http_request.state, "request_id", "unknown")

    ensure_subject_access(requester, subjectId)

    from_row = (page - 1) * pageSize
    to_row = from_row + pageSize - 1

    response = (
        supabase.table("unidades")
        .select("*", count="exact")
        .eq("disciplina_id", subjectId)
        .order("criado_em", desc=True)
        .range(from_row, to_row)
        .execute()
    )

    error_message = extract_response_error(response)
    if error_message:
        raise AppError(message=error_message, status_code=400, error_code="BAD_REQUEST")

    items = extract_response_data(response) or []
    bncc_by_unit = get_bncc_refs_by_unit_ids([str(item.get("id")) for item in items if item.get("id")])
    items_with_bncc = [
        {
            **item,
            "bncc": bncc_by_unit.get(str(item.get("id")), []),
        }
        for item in items
    ]
    total = getattr(response, "count", None)
    if total is None and isinstance(response, dict):
        total = response.get("count")
    total = int(total or 0)

    return success_response(
        data={
            "items": items_with_bncc,
            "total": total,
            "page": page,
            "pageSize": pageSize,
            "hasNextPage": from_row + len(items_with_bncc) < total,
        },
        request_id=request_id,
    )


@units_management_router.get("/{unit_id}")
async def get_unit(unit_id: str, http_request: Request):
    requester = get_requester_context(http_request)
    request_id = getattr(http_request.state, "request_id", "unknown")

    unit, _subject = ensure_unit_access(requester, unit_id)
    unit_bncc = get_bncc_refs_by_unit_ids([unit_id]).get(unit_id, [])

    return success_response(data={**unit, "bncc": unit_bncc}, request_id=request_id)


@units_management_router.post("")
async def create_unit(payload: CreateUnitPayload, http_request: Request):
    requester = get_requester_context(http_request)
    request_id = getattr(http_request.state, "request_id", "unknown")

    ensure_subject_access(requester, payload.disciplina_id)

    response = (
        supabase.table("unidades")
        .insert(
            {
                "disciplina_id": payload.disciplina_id,
                "tema": payload.tema,
                "descricao": payload.descricao,
                "gerado_ia": bool(payload.gerado_ia),
            }
        )
        .execute()
    )

    error_message = extract_response_error(response)
    if error_message:
        raise AppError(message=error_message, status_code=400, error_code="BAD_REQUEST")

    data = extract_response_data(response) or []
    if not data:
        raise AppError(message="Falha ao criar unidade", status_code=500, error_code="INTERNAL_ERROR")

    created = data[0]
    bncc_codes = replace_unit_bncc_refs(str(created.get("id")), payload.bncc)

    return success_response(data={**created, "bncc": bncc_codes}, status_code=201, request_id=request_id)


@units_management_router.patch("/{unit_id}")
async def update_unit(unit_id: str, payload: UpdateUnitPayload, http_request: Request):
    requester = get_requester_context(http_request)
    request_id = getattr(http_request.state, "request_id", "unknown")

    ensure_unit_access(requester, unit_id)

    update_data: dict[str, Any] = {"atualizado_em": datetime.utcnow().isoformat()}
    if payload.tema is not None:
        update_data["tema"] = payload.tema
    if payload.descricao is not None:
        update_data["descricao"] = payload.descricao

    response = (
        supabase.table("unidades")
        .update(update_data)
        .eq("id", unit_id)
        .execute()
    )

    error_message = extract_response_error(response)
    if error_message:
        raise AppError(message=error_message, status_code=400, error_code="BAD_REQUEST")

    if payload.bncc is not None:
        replace_unit_bncc_refs(unit_id, payload.bncc)

    updated, _subject = ensure_unit_access(requester, unit_id)
    updated_bncc = get_bncc_refs_by_unit_ids([unit_id]).get(unit_id, [])
    return success_response(data={**updated, "bncc": updated_bncc}, request_id=request_id)


@units_management_router.delete("/{unit_id}")
async def delete_unit(unit_id: str, http_request: Request):
    requester = get_requester_context(http_request)
    request_id = getattr(http_request.state, "request_id", "unknown")

    ensure_unit_access(requester, unit_id)

    response = supabase.table("unidades").delete().eq("id", unit_id).execute()
    error_message = extract_response_error(response)
    if error_message:
        raise AppError(message=error_message, status_code=400, error_code="BAD_REQUEST")

    return success_response(data={"deleted": True}, request_id=request_id)


@units_management_router.post("/suggestions")
async def suggest_units(subjectId: str, http_request: Request):
    requester = get_requester_context(http_request)
    request_id = getattr(http_request.state, "request_id", "unknown")

    subject = ensure_subject_access(requester, subjectId)
    suggestions = await suggest_units_for_subject(subjectId, subject)

    return success_response(data=suggestions, request_id=request_id)


@units_management_router.post("/statuses")
async def get_unit_statuses(unitIds: list[str], http_request: Request):
    requester = get_requester_context(http_request)
    request_id = getattr(http_request.state, "request_id", "unknown")

    if not unitIds:
        return success_response(data={}, request_id=request_id)

    return success_response(data=get_status_by_unit(unitIds, requester), request_id=request_id)
