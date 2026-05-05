from __future__ import annotations

from datetime import datetime
from typing import Any

from app.api.null_safety import get_or_raise, safe_extract_response_data_or_empty
from app.api.router_helpers import extract_response_data, extract_response_error
from app.db.supabase import supabase
from app.domain.errors import AppError, BadRequestError

from .constants import AUDIT_ACTION_SET_GLOBAL_LIMIT
from .helpers import current_month_start, limit_tipo_by_material, material_by_limit_tipo


def get_global_config(strict: bool = True) -> dict[str, Any]:
    response = (
        supabase.table("auditoria_acao")
        .select("detalhes")
        .eq("acao", AUDIT_ACTION_SET_GLOBAL_LIMIT)
        .order("data_hora", desc=True)
        .limit(1)
        .execute()
    )

    error = extract_response_error(response)
    if error:
        raise AppError(message=error, status_code=400, error_code="BAD_REQUEST")

    data = safe_extract_response_data_or_empty(response, "get_global_config")
    if not data:
        if not strict:
            return {"globalQuantity": 0, "typeQuantities": None}
        raise BadRequestError("Configuração global de créditos não definida. Configure em Créditos primeiro.")

    details = get_or_raise(data[0], "detalhes", "credit config details", "get_global_config")
    if isinstance(details, str):
        import json

        details = json.loads(details)

    global_quantity = int(get_or_raise(details, "limit", "credit limit", "get_global_config") or 0)
    type_quantities = details.get("quantities")

    if global_quantity < 0:
        raise BadRequestError("Configuração global de créditos inválida.")

    valid_type_quantities = None
    if isinstance(type_quantities, dict):
        parsed = {
            "unidade": int(type_quantities.get("unidade") or 0),
            "plano": int(type_quantities.get("plano") or 0),
            "atividade": int(type_quantities.get("atividade") or 0),
            "slide": int(type_quantities.get("slide") or 0),
        }
        if any(value < 0 for value in parsed.values()):
            raise BadRequestError("Configuração global de créditos inválida.")
        if any(value > 0 for value in parsed.values()):
            valid_type_quantities = parsed

    return {
        "globalQuantity": global_quantity,
        "typeQuantities": valid_type_quantities,
    }


def get_assigned_disciplines_count(user_id: str) -> int:
    response = (
        supabase.table("professor_disciplina_autorizada")
        .select("id", count="exact")
        .eq("professor_id", user_id)
        .limit(1)
        .execute()
    )

    error = extract_response_error(response)
    if error:
        raise AppError(message=error, status_code=400, error_code="BAD_REQUEST")

    count = getattr(response, "count", None)
    if count is None and isinstance(response, dict):
        count = response.get("count")
    if count is None:
        raise AppError(message="Erro ao contar disciplinas autorizadas", status_code=500, error_code="INTERNAL_ERROR")
    return int(count)


def upsert_monthly_limits(user_id: str, total_credits: int, type_limits: dict[str, int]) -> None:
    ano_mes = current_month_start()

    monthly_response = (
        supabase.table("limite_mensal")
        .upsert(
            {
                "professor_id": user_id,
                "ano_mes": ano_mes,
                "limite_total": total_credits,
                "atualizado_em": datetime.utcnow().isoformat(),
            },
            on_conflict="professor_id,ano_mes",
        )
        .execute()
    )

    monthly_error = extract_response_error(monthly_response)
    if monthly_error:
        raise AppError(message=monthly_error, status_code=400, error_code="BAD_REQUEST")

    monthly_data = safe_extract_response_data_or_empty(monthly_response, "upsert_monthly_limits")
    if not monthly_data:
        raise AppError(message="Erro ao salvar limite mensal", status_code=500, error_code="INTERNAL_ERROR")

    monthly_id = get_or_raise(monthly_data[0], "id", "monthly limit ID", "upsert_monthly_limits")
    tipo_by_material = limit_tipo_by_material()

    payload = [
        {
            "limite_mensal_id": monthly_id,
            "tipo": tipo_by_material[material],
            "limite_qtd": int(value),
        }
        for material, value in type_limits.items()
    ]

    type_response = supabase.table("limite_mensal_tipo").upsert(payload, on_conflict="limite_mensal_id,tipo").execute()
    type_error = extract_response_error(type_response)
    if type_error:
        raise AppError(message=type_error, status_code=400, error_code="BAD_REQUEST")


def get_current_monthly_limit_row(user_id: str) -> dict[str, Any]:
    """Get current monthly limit row, raising error if not found."""
    response = (
        supabase.table("limite_mensal")
        .select("id, limite_total")
        .eq("professor_id", user_id)
        .eq("ano_mes", current_month_start())
        .limit(1)
        .execute()
    )

    error = extract_response_error(response)
    if error:
        raise AppError(message=error, status_code=400, error_code="BAD_REQUEST")

    data = safe_extract_response_data_or_empty(response, f"get_current_monthly_limit_row({user_id})")
    if not data:
        raise AppError(message="Limite mensal não encontrado. Contate um administrador.", status_code=500, error_code="INTERNAL_ERROR")
    return data[0]


def get_type_limits_by_monthly_id(monthly_id: str) -> dict[str, int]:
    response = (
        supabase.table("limite_mensal_tipo")
        .select("tipo, limite_qtd")
        .eq("limite_mensal_id", monthly_id)
        .execute()
    )

    error = extract_response_error(response)
    if error:
        raise AppError(message=error, status_code=400, error_code="BAD_REQUEST")

    material_by_tipo = material_by_limit_tipo()
    limits = {"unidade": 0, "plano": 0, "atividade": 0, "slide": 0}
    
    rows = safe_extract_response_data_or_empty(response, f"get_type_limits_by_monthly_id({monthly_id})")
    for row in rows:
        tipo = get_or_raise(row, "tipo", "limit type", "get_type_limits_by_monthly_id")
        material = material_by_tipo.get(tipo)
        if material:
            qtd = get_or_raise(row, "limite_qtd", "limit quantity", "get_type_limits_by_monthly_id")
            limits[material] = int(qtd)
    return limits


def materialize_monthly_limits_for_all_professors() -> list[str]:
    response = (
        supabase.table("usuario")
        .select("id")
        .eq("tipo_perfil", "professor")
        .eq("ativo", True)
        .execute()
    )

    error = extract_response_error(response)
    if error:
        raise AppError(message=error, status_code=400, error_code="BAD_REQUEST")

    rows = safe_extract_response_data_or_empty(response, "materialize_monthly_limits_for_all_professors")
    return [get_or_raise(row, "id", "professor ID", "materialize_monthly_limits_for_all_professors") for row in rows]
