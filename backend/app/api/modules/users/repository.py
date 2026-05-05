from __future__ import annotations

from typing import Any

from app.api.null_safety import safe_extract_response_data_or_empty
from app.db.supabase import supabase
from app.domain.errors import AppError, NotFoundError

from .constants import USER_SELECT_FIELDS
from .helpers import extract_response_data, extract_response_error, map_user_row, normalize_disciplines


def _get_authorized_disciplines_map(user_ids: list[str]) -> dict[str, list[dict[str, str]]]:
    if not user_ids:
        return {}
    try:
        response = (
            supabase.table("professor_disciplina_autorizada")
            .select("professor_id, nome")
            .in_("professor_id", user_ids)
            .execute()
        )
        data = safe_extract_response_data_or_empty(
            response, f"_get_authorized_disciplines_map({len(user_ids)})"
        )
    except Exception:
        return {}

    grouped: dict[str, list[dict[str, str]]] = {}
    for row in data:
        professor_id = row.get("professor_id")
        name = row.get("nome")
        if not isinstance(professor_id, str) or not professor_id.strip():
            continue
        if not isinstance(name, str) or not name.strip():
            continue
        grouped.setdefault(professor_id, []).append({"nome": name})
    return grouped


def sync_authorized_disciplines(user_id: str, disciplines: list[str]) -> None:
    normalized = normalize_disciplines(disciplines)

    current_response = (
        supabase.table("professor_disciplina_autorizada")
        .select("nome")
        .eq("professor_id", user_id)
        .execute()
    )

    current_data = safe_extract_response_data_or_empty(
        current_response, f"sync_authorized_disciplines({user_id})"
    )
    current = {row.get("nome") for row in current_data if row.get("nome")}
    target = set(normalized)

    to_insert = sorted(target - current)
    to_delete = sorted(current - target)

    if to_insert:
        insert_payload = [{"professor_id": user_id, "nome": name} for name in to_insert]
        insert_response = (
            supabase.table("professor_disciplina_autorizada")
            .upsert(insert_payload, on_conflict="professor_id,nome")
            .execute()
        )
        insert_error = extract_response_error(insert_response)
        if insert_error:
            raise AppError(message=insert_error, status_code=400, error_code="BAD_REQUEST")

    if to_delete:
        delete_response = (
            supabase.table("professor_disciplina_autorizada")
            .delete()
            .eq("professor_id", user_id)
            .in_("nome", to_delete)
            .execute()
        )
        delete_error = extract_response_error(delete_response)
        if delete_error:
            raise AppError(message=delete_error, status_code=400, error_code="BAD_REQUEST")


def get_user_by_id(user_id: str) -> dict[str, Any]:
    """
    Get user by ID, raising NotFoundError if not found.
    Returns user dict, never None.
    """
    response = (
        supabase.table("usuario")
        .select(USER_SELECT_FIELDS)
        .eq("id", user_id)
        .limit(1)
        .execute()
    )

    data = safe_extract_response_data_or_empty(response, f"get_user_by_id({user_id})")
    if not data:
        raise NotFoundError(f"Usuário {user_id} não encontrado")
    row = data[0]
    disciplines_map = _get_authorized_disciplines_map([user_id])
    row["professor_disciplina_autorizada"] = disciplines_map.get(user_id, [])
    return map_user_row(row)
