from __future__ import annotations

from datetime import datetime
import logging
from typing import Any

from app.api.router_helpers import extract_response_data, extract_response_error
from app.db.supabase import supabase
from app.domain.errors import AppError


logger = logging.getLogger("uvicorn")


def create_audit_record(
    user_id: str,
    profile: str,
    action: str,
    entity: str,
    entity_id: str | None,
    details: dict | None,
) -> None:
    response = (
        supabase.table("auditoria_acao")
        .insert(
            {
                "usuario_id": user_id,
                "perfil": profile,
                "acao": action,
                "entidade": entity,
                "entidade_id": entity_id,
                "detalhes": details,
                "data_hora": datetime.utcnow().isoformat(),
            }
        )
        .execute()
    )

    error_message = extract_response_error(response)
    if error_message:
        raise AppError(message=error_message, status_code=400, error_code="BAD_REQUEST")


def try_create_audit_record(
    user_id: str,
    profile: str,
    action: str,
    entity: str,
    entity_id: str | None,
    details: dict | None,
) -> None:
    try:
        create_audit_record(user_id, profile, action, entity, entity_id, details)
    except Exception as exc:
        logger.warning("Falha ao registrar auditoria (%s/%s): %s", action, entity, exc)


def list_audit_records(
    page: int,
    page_size: int,
    user_id: str | None = None,
    profile: str | None = None,
    action: str | None = None,
    entity: str | None = None,
    start_date: str | None = None,
    end_date: str | None = None,
) -> dict[str, Any]:
    from_row = (page - 1) * page_size
    to_row = from_row + page_size - 1

    query = (
        supabase.table("auditoria_acao")
        .select(
            "id, usuario_id, perfil, acao, entidade, entidade_id, detalhes, data_hora, "
            "usuario:usuario_id(id, nome, email, tipo_perfil)",
            count="exact",
        )
        .order("data_hora", desc=True)
    )

    if user_id:
        query = query.eq("usuario_id", user_id)
    if profile:
        query = query.eq("perfil", profile)
    if action:
        query = query.eq("acao", action)
    if entity:
        query = query.eq("entidade", entity)
    if start_date:
        query = query.gte("data_hora", start_date)
    if end_date:
        query = query.lte("data_hora", end_date)

    response = query.range(from_row, to_row).execute()
    error_message = extract_response_error(response)
    if error_message:
        raise AppError(message=error_message, status_code=400, error_code="BAD_REQUEST")

    rows = extract_response_data(response) or []
    total = getattr(response, "count", None)
    if total is None and isinstance(response, dict):
        total = response.get("count")
    total_int = int(total or 0)

    items: list[dict[str, Any]] = []
    for row in rows:
        user = row.get("usuario") or {}
        items.append(
            {
                "id": row.get("id"),
                "userId": row.get("usuario_id"),
                "profile": row.get("perfil"),
                "action": row.get("acao"),
                "entity": row.get("entidade"),
                "entityId": row.get("entidade_id"),
                "details": row.get("detalhes") or {},
                "timestamp": row.get("data_hora"),
                "user": {
                    "id": user.get("id"),
                    "name": user.get("nome"),
                    "email": user.get("email"),
                    "profile": user.get("tipo_perfil"),
                },
            }
        )

    return {
        "items": items,
        "total": total_int,
        "page": page,
        "pageSize": page_size,
        "hasNextPage": from_row + len(items) < total_int,
    }
