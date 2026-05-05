from __future__ import annotations

from datetime import datetime
from typing import Any

from app.api.router_helpers import extract_response_data, extract_response_error
from app.db.supabase import supabase
from app.domain.errors import AppError, BadRequestError, NotFoundError


def ensure_authorized_discipline(professor_id: str, discipline_name: str) -> None:
    response = (
        supabase.table("professor_disciplina_autorizada")
        .select("id", count="exact")
        .eq("professor_id", professor_id)
        .eq("nome", discipline_name)
        .limit(1)
        .execute()
    )

    error_message = extract_response_error(response)
    if error_message:
        raise AppError(message=error_message, status_code=400, error_code="BAD_REQUEST")

    count = getattr(response, "count", None)
    if count is None and isinstance(response, dict):
        count = response.get("count")

    if not int(count or 0):
        raise BadRequestError("A disciplina selecionada não está autorizada para este professor.")


def get_subject_or_404(subject_id: str) -> dict[str, Any]:
    response = (
        supabase.table("disciplinas")
        .select("*")
        .eq("id", subject_id)
        .limit(1)
        .execute()
    )

    error_message = extract_response_error(response)
    if error_message:
        raise AppError(message=error_message, status_code=400, error_code="BAD_REQUEST")

    data = extract_response_data(response) or []
    if not data:
        raise NotFoundError("Disciplina não encontrada")

    return data[0]


def build_subject_update_data(payload: dict[str, Any]) -> dict[str, Any]:
    update_data: dict[str, Any] = {"atualizado_em": datetime.utcnow().isoformat()}
    if payload.get("nome") is not None:
        update_data["nome"] = payload["nome"]
    if payload.get("area_ensino") is not None:
        update_data["area_ensino"] = payload["area_ensino"]
    if payload.get("serie") is not None:
        update_data["serie"] = payload["serie"]
    if payload.get("descricao") is not None:
        update_data["descricao"] = payload["descricao"]
    return update_data
