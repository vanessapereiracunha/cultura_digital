from __future__ import annotations

from typing import Any

from app.db.supabase import supabase
from app.domain.errors import AppError, ForbiddenError, NotFoundError

from .auth import ensure_ipaags, get_request_auth_token, get_requester_context
from .constants import USER_SELECT_FIELDS
from .edge_function import create_user_via_edge_function
from .helpers import (
    extract_response_data,
    extract_response_error,
    generate_provisional_password,
    map_user_row,
    normalize_disciplines,
    normalize_email,
)
from .repository import get_user_by_id, sync_authorized_disciplines
from app.api.modules.usage.service import ensure_current_monthly_limits
from .repository import _get_authorized_disciplines_map


def list_users_data(
    requester: dict[str, object],
    page: int,
    page_size: int,
    municipality_id: str | None,
    profile: str | None,
    search: str | None,
    active: bool | None,
) -> dict[str, Any]:
    from_row = (page - 1) * page_size
    to_row = from_row + page_size - 1

    query = (
        supabase.table("usuario")
        .select(USER_SELECT_FIELDS, count="exact")
        .order("nome")
    )

    if requester["profile"] == "gestor":
        query = query.eq("municipio_id", requester.get("municipalityId"))
        query = query.eq("tipo_perfil", "professor")
    elif requester["profile"] != "ipaags":
        raise ForbiddenError("Sem permissão para listar usuários")

    if municipality_id:
        query = query.eq("municipio_id", municipality_id)

    if profile:
        query = query.eq("tipo_perfil", profile)

    if search and search.strip():
        term = search.strip()
        query = query.or_(f"nome.ilike.%{term}%,email.ilike.%{term}%")

    if active is not None:
        query = query.eq("ativo", active)

    response = query.range(from_row, to_row).execute()
    error_message = extract_response_error(response)
    if error_message:
        raise AppError(message=error_message, status_code=400, error_code="BAD_REQUEST")

    data = extract_response_data(response) or []
    total = getattr(response, "count", None)
    if total is None and isinstance(response, dict):
        total = response.get("count")
    total = int(total or 0)

    discipline_map = _get_authorized_disciplines_map([str(row.get("id")) for row in data if row.get("id")])
    for row in data:
        row_id = row.get("id")
        if isinstance(row_id, str):
            row["professor_disciplina_autorizada"] = discipline_map.get(row_id, [])
        else:
            row["professor_disciplina_autorizada"] = []

    items = [map_user_row(row) for row in data]
    return {
        "items": items,
        "total": total,
        "page": page,
        "pageSize": page_size,
        "hasNextPage": from_row + len(items) < total,
    }


def create_user_data(payload, auth_token: str) -> dict[str, Any]:
    user_id, provisional_password = create_user_via_edge_function(payload, auth_token)
    # get_user_by_id raises NotFoundError if not found - no need to check for None
    created_user = get_user_by_id(user_id)

    if created_user.get("profile") == "professor" and created_user.get("authorizedDisciplines"):
        try:
            ensure_current_monthly_limits(user_id)
        except Exception as exc:
            # Do not block user creation if the global credit config is still unavailable.
            # The admin can set it later and existing professors will be materialized.
            import logging

            logger = logging.getLogger("uvicorn")
            logger.warning("Não foi possível materializar créditos iniciais do professor %s: %s", user_id, exc)

    return {
        "user": created_user,
        "provisionalPassword": provisional_password,
    }


def clear_provisional_password_data(user_id: str) -> dict[str, bool]:
    response = (
        supabase.table("usuario")
        .update({"senha_provisoria": False})
        .eq("id", user_id)
        .execute()
    )

    error_message = extract_response_error(response)
    if error_message:
        raise AppError(message=error_message, status_code=400, error_code="BAD_REQUEST")

    return {"updated": True}


def ensure_user_visibility(requester: dict[str, object], user_id: str) -> dict[str, Any]:
    # get_user_by_id raises NotFoundError if not found - no need to check
    user = get_user_by_id(user_id)

    # Always allow self-visibility regardless of role.
    requester_id = requester.get("id")
    if isinstance(requester_id, str) and requester_id == user_id:
        return user

    if requester["profile"] == "gestor":
        if user.get("profile") != "professor" or user.get("municipalityId") != requester.get("municipalityId"):
            raise ForbiddenError("Sem permissão para visualizar este usuário")
    elif requester["profile"] != "ipaags" and requester["id"] != user_id:
        raise ForbiddenError("Sem permissão para visualizar este usuário")

    return user


def update_user_data(user_id: str, payload) -> dict[str, Any]:
    current = get_user_by_id(user_id)
    if not current:
        raise NotFoundError("Usuário não encontrado")

    update_data: dict[str, Any] = {}
    if payload.name is not None:
        update_data["nome"] = payload.name.strip()
    if payload.email is not None:
        update_data["email"] = normalize_email(payload.email)
    if payload.phone is not None:
        update_data["telefone"] = payload.phone.strip() if payload.phone.strip() else None
    if payload.address is not None:
        update_data["endereco"] = payload.address.strip() if payload.address.strip() else None
    if payload.municipalityId is not None:
        update_data["municipio_id"] = payload.municipalityId

    if update_data:
        response = (
            supabase.table("usuario")
            .update(update_data)
            .eq("id", user_id)
            .execute()
        )
        error_message = extract_response_error(response)
        if error_message:
            raise AppError(message=error_message, status_code=400, error_code="BAD_REQUEST")

    if current.get("profile") == "professor" and payload.authorizedDisciplines is not None:
        sync_authorized_disciplines(user_id, payload.authorizedDisciplines)

        try:
            ensure_current_monthly_limits(user_id)
        except Exception as exc:
            import logging

            logger = logging.getLogger("uvicorn")
            logger.warning("Não foi possível atualizar créditos do professor %s após alteração de disciplinas: %s", user_id, exc)

    updated = get_user_by_id(user_id)
    if not updated:
        raise AppError(message="Falha ao carregar usuário atualizado", status_code=500, error_code="INTERNAL_ERROR")

    return updated


def update_user_status_data(user_id: str, active: bool) -> dict[str, Any]:
    response = (
        supabase.table("usuario")
        .update({"ativo": active})
        .eq("id", user_id)
        .execute()
    )

    error_message = extract_response_error(response)
    if error_message:
        raise AppError(message=error_message, status_code=400, error_code="BAD_REQUEST")

    return {"id": user_id, "active": active}


def get_user_by_email_data(email: str) -> dict[str, Any] | None:
    response = (
        supabase.table("usuario")
        .select(USER_SELECT_FIELDS)
        .eq("email", normalize_email(email))
        .limit(1)
        .execute()
    )

    error_message = extract_response_error(response)
    if error_message:
        raise AppError(message=error_message, status_code=400, error_code="BAD_REQUEST")

    data = extract_response_data(response) or []
    if not data:
        return None
    row = data[0]
    user_id = row.get("id")
    if isinstance(user_id, str):
        disciplines_map = _get_authorized_disciplines_map([user_id])
        row["professor_disciplina_autorizada"] = disciplines_map.get(user_id, [])
    else:
        row["professor_disciplina_autorizada"] = []
    return map_user_row(row)

__all__ = [
    "USER_SELECT_FIELDS",
    "clear_provisional_password_data",
    "create_user_via_edge_function",
    "create_user_data",
    "ensure_ipaags",
    "ensure_user_visibility",
    "extract_response_data",
    "extract_response_error",
    "generate_provisional_password",
    "get_user_by_email_data",
    "get_request_auth_token",
    "get_requester_context",
    "get_user_by_id",
    "list_users_data",
    "map_user_row",
    "normalize_disciplines",
    "normalize_email",
    "sync_authorized_disciplines",
    "update_user_data",
    "update_user_status_data",
]
