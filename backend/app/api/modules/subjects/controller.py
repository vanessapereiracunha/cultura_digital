from __future__ import annotations

from fastapi import APIRouter, Query, Request

from app.api.modules.audit.service import try_create_audit_record
from app.api.null_safety import get_or_raise
from app.api.response_utils import success_response
from app.api.router_helpers import (
    ensure_subject_visibility,
    extract_response_data,
    extract_response_error,
    get_requester_context,
    get_user_row,
)
from app.db.supabase import supabase
from app.domain.errors import AppError
from app.api.modules.subjects.schemas import CreateSubjectPayload, UpdateSubjectPayload
from app.api.modules.subjects.service import (
    build_subject_update_data,
    ensure_authorized_discipline,
    get_subject_or_404,
)

subjects_router = APIRouter()


def _build_subject_change_details(current: dict, updated: dict) -> dict:
    labels = {
        "nome": "nome",
        "area_ensino": "área de ensino",
        "serie": "série",
        "descricao": "descrição",
    }

    changes: list[dict] = []
    for field, label in labels.items():
        before = current.get(field)
        after = updated.get(field)
        if before != after:
            changes.append({"field": label, "from": before, "to": after})

    # Validate required fields exist
    subject_id = updated.get("id") or current.get("id")
    professor_id = updated.get("professor_id") or current.get("professor_id")
    
    if not subject_id:
        raise ValueError("Subject ID not found in current or updated record")
    if not professor_id:
        raise ValueError("Professor ID not found in current or updated record")

    details: dict = {
        "subjectId": subject_id,
        "professorId": professor_id,
        "changes": changes,
    }

    if len(changes) == 1:
        details["field"] = changes[0]["field"]
        details["from"] = changes[0]["from"]
        details["to"] = changes[0]["to"]

    return details


@subjects_router.get("")
async def list_subjects(
    http_request: Request,
    professorId: str = Query(...),
    page: int = Query(default=1, ge=1),
    pageSize: int = Query(default=12, ge=1, le=100),
):
    requester = get_requester_context(http_request)
    professor_row = get_user_row(professorId)
    ensure_subject_visibility(requester, professor_row)

    request_id = getattr(http_request.state, "request_id", "unknown")
    from_row = (page - 1) * pageSize
    to_row = from_row + pageSize - 1

    response = (
        supabase.table("disciplinas")
        .select("*", count="exact")
        .eq("professor_id", professorId)
        .order("criado_em", desc=True)
        .range(from_row, to_row)
        .execute()
    )

    error_message = extract_response_error(response)
    if error_message:
        raise AppError(message=error_message, status_code=400, error_code="BAD_REQUEST")

    items = extract_response_data(response) or []
    total = getattr(response, "count", None)
    if total is None and isinstance(response, dict):
        total = response.get("count")
    total = int(total or 0)

    return success_response(
        data={
            "items": items,
            "total": total,
            "page": page,
            "pageSize": pageSize,
            "hasNextPage": from_row + len(items) < total,
        },
        request_id=request_id,
    )


@subjects_router.get("/{subject_id}")
async def get_subject(subject_id: str, http_request: Request):
    requester = get_requester_context(http_request)
    request_id = getattr(http_request.state, "request_id", "unknown")

    subject = get_subject_or_404(subject_id)
    professor_row = get_user_row(subject["professor_id"])
    ensure_subject_visibility(requester, professor_row)

    return success_response(data=subject, request_id=request_id)


@subjects_router.post("")
async def create_subject(payload: CreateSubjectPayload, http_request: Request):
    requester = get_requester_context(http_request)
    request_id = getattr(http_request.state, "request_id", "unknown")

    professor_row = get_user_row(payload.professorId)
    ensure_subject_visibility(requester, professor_row)

    ensure_authorized_discipline(payload.professorId, payload.nome)

    response = (
        supabase.table("disciplinas")
        .insert(
            {
                "professor_id": payload.professorId,
                "nome": payload.nome,
                "area_ensino": payload.area_ensino,
                "serie": payload.serie,
                "descricao": payload.descricao,
            }
        )
        .execute()
    )

    error_message = extract_response_error(response)
    if error_message:
        raise AppError(message=error_message, status_code=400, error_code="BAD_REQUEST")

    data = extract_response_data(response) or []
    if not data:
        raise AppError(message="Falha ao criar disciplina", status_code=500, error_code="INTERNAL_ERROR")

    created = data[0]
    try_create_audit_record(
        user_id=str(requester["id"]),
        profile=str(requester.get("profile") or "professor"),
        action="CREATE_SUBJECT",
        entity="DISCIPLINA",
        entity_id=created.get("id"),
        details={
            "subjectId": created.get("id"),
            "professorId": created.get("professor_id"),
            "nome": created.get("nome"),
            "areaEnsino": created.get("area_ensino"),
            "serie": created.get("serie"),
        },
    )

    return success_response(data=created, status_code=201, request_id=request_id)


@subjects_router.patch("/{subject_id}")
async def update_subject(subject_id: str, payload: UpdateSubjectPayload, http_request: Request):
    requester = get_requester_context(http_request)
    request_id = getattr(http_request.state, "request_id", "unknown")

    current = get_subject_or_404(subject_id)
    professor_row = get_user_row(current["professor_id"])
    ensure_subject_visibility(requester, professor_row)

    if payload.nome and payload.nome != current.get("nome"):
        ensure_authorized_discipline(current["professor_id"], payload.nome)

    update_data = build_subject_update_data(payload.model_dump())

    response = (
        supabase.table("disciplinas")
        .update(update_data)
        .eq("id", subject_id)
        .execute()
    )

    error_message = extract_response_error(response)
    if error_message:
        raise AppError(message=error_message, status_code=400, error_code="BAD_REQUEST")

    updated = get_subject_or_404(subject_id)
    try_create_audit_record(
        user_id=str(requester["id"]),
        profile=str(requester.get("profile") or "professor"),
        action="UPDATE_SUBJECT",
        entity="DISCIPLINA",
        entity_id=subject_id,
        details=_build_subject_change_details(current, updated),
    )

    return success_response(data=updated, request_id=request_id)


@subjects_router.delete("/{subject_id}")
async def delete_subject(subject_id: str, http_request: Request):
    requester = get_requester_context(http_request)
    request_id = getattr(http_request.state, "request_id", "unknown")

    current = get_subject_or_404(subject_id)
    professor_row = get_user_row(current["professor_id"])
    ensure_subject_visibility(requester, professor_row)

    response = supabase.table("disciplinas").delete().eq("id", subject_id).execute()
    error_message = extract_response_error(response)
    if error_message:
        raise AppError(message=error_message, status_code=400, error_code="BAD_REQUEST")

    try_create_audit_record(
        user_id=str(requester["id"]),
        profile=str(requester.get("profile") or "professor"),
        action="DELETE_SUBJECT",
        entity="DISCIPLINA",
        entity_id=subject_id,
        details={
            "subjectId": subject_id,
            "professorId": current.get("professor_id"),
            "nome": current.get("nome"),
            "areaEnsino": current.get("area_ensino"),
            "serie": current.get("serie"),
        },
    )

    return success_response(data={"deleted": True}, request_id=request_id)
