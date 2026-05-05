from __future__ import annotations

from datetime import datetime
from typing import Any

from app.api.router_helpers import extract_response_error
from app.db.supabase import supabase
from app.domain.errors import AppError, BadRequestError

from .constants import AUDIT_ACTION_SET_GLOBAL_LIMIT, DEFAULT_COSTS
from .helpers import calculate_type_limits, normalize_material_limits
from .repository import (
    get_assigned_disciplines_count,
    get_current_monthly_limit_row,
    get_global_config,
    get_type_limits_by_monthly_id,
    materialize_monthly_limits_for_all_professors as list_active_professor_ids,
    upsert_monthly_limits,
)


def ensure_current_monthly_limits(user_id: str) -> dict[str, Any]:
    config = get_global_config()
    assigned_disciplines_count = get_assigned_disciplines_count(user_id)

    total_credits = config["globalQuantity"] * assigned_disciplines_count
    if config.get("typeQuantities"):
        type_limits = {
            material: int(config["typeQuantities"][material]) * assigned_disciplines_count
            for material in DEFAULT_COSTS.keys()
        }
    else:
        type_limits = calculate_type_limits(total_credits, DEFAULT_COSTS)

    upsert_monthly_limits(user_id, total_credits, type_limits)

    return {
        "globalPerDiscipline": config["globalQuantity"],
        "assignedDisciplinesCount": assigned_disciplines_count,
        "totalCredits": total_credits,
        "typeLimits": type_limits,
    }


def materialize_monthly_limits_for_all_professors() -> None:
    for professor_id in list_active_professor_ids():
        ensure_current_monthly_limits(professor_id)


def get_user_usage_summary(user_id: str) -> dict[str, Any]:
    current = get_current_monthly_limit_row(user_id)
    if current:
        current_limits = {
            "totalCredits": int(current.get("limite_total") or 0),
            "assignedDisciplinesCount": get_assigned_disciplines_count(user_id),
            "typeLimits": get_type_limits_by_monthly_id(current["id"]),
        }
        count = current_limits["assignedDisciplinesCount"]
        current_limits["globalPerDiscipline"] = (
            current_limits["totalCredits"] // count if count > 0 else current_limits["totalCredits"]
        )
    else:
        current_limits = ensure_current_monthly_limits(user_id)

    start_of_month = datetime.utcnow().replace(day=1, hour=0, minute=0, second=0, microsecond=0).isoformat()
    end_of_month = datetime.utcnow().isoformat()

    details = {"unidade": 0, "plano": 0, "atividade": 0, "slide": 0}
    used = 0

    for material in details.keys():
        event_response = (
            supabase.table("geracao_ia_evento")
            .select("id", count="exact")
            .eq("professor_id", user_id)
            .eq("status", "sucesso")
            .eq("tipo_material", material)
            .gte("data_hora", start_of_month)
            .lte("data_hora", end_of_month)
            .limit(1)
            .execute()
        )

        event_error = extract_response_error(event_response)
        if event_error:
            raise AppError(message=event_error, status_code=400, error_code="BAD_REQUEST")

        event_count = getattr(event_response, "count", None)
        if event_count is None and isinstance(event_response, dict):
            event_count = event_response.get("count")
        event_count = int(event_count or 0)

        details[material] = event_count
        used += event_count * DEFAULT_COSTS[material]

    limit = int(current_limits["totalCredits"])
    percentage = min((used / limit) * 100, 100) if limit > 0 else 0

    return {
        "limit": limit,
        "used": used,
        "percentage": percentage,
        "baseLimit": int(current_limits["globalPerDiscipline"]),
        "assignedDisciplinesCount": int(current_limits["assignedDisciplinesCount"]),
        "details": details,
        "typeLimits": current_limits["typeLimits"],
    }


def set_global_limit_config(requester_id: str, global_quantity: int, type_quantities: dict[str, int] | None) -> dict[str, bool]:
    if global_quantity < 0:
        raise BadRequestError("O limite global por disciplina não pode ser negativo.")

    details = {
        "limit": global_quantity,
        "quantities": type_quantities,
    }

    response = (
        supabase.table("auditoria_acao")
        .insert(
            {
                "usuario_id": requester_id,
                "perfil": "ipaags",
                "acao": AUDIT_ACTION_SET_GLOBAL_LIMIT,
                "entidade": "SISTEMA",
                "detalhes": details,
                "data_hora": datetime.utcnow().isoformat(),
            }
        )
        .execute()
    )

    error = extract_response_error(response)
    if error:
        raise AppError(message=error, status_code=400, error_code="BAD_REQUEST")

    materialize_monthly_limits_for_all_professors()
    return {"updated": True}


def log_generation_event(user_id: str, material_type: str) -> dict[str, bool]:
    response = (
        supabase.table("geracao_ia_evento")
        .insert(
            {
                "professor_id": user_id,
                "tipo_material": material_type,
                "data_hora": datetime.utcnow().isoformat(),
                "status": "sucesso",
            }
        )
        .execute()
    )

    error = extract_response_error(response)
    if error:
        raise AppError(message=error, status_code=400, error_code="BAD_REQUEST")

    return {"logged": True}


__all__ = [
    "AUDIT_ACTION_SET_GLOBAL_LIMIT",
    "DEFAULT_COSTS",
    "calculate_type_limits",
    "ensure_current_monthly_limits",
    "get_current_monthly_limit_row",
    "get_global_config",
    "get_type_limits_by_monthly_id",
    "get_user_usage_summary",
    "log_generation_event",
    "materialize_monthly_limits_for_all_professors",
    "normalize_material_limits",
    "set_global_limit_config",
    "upsert_monthly_limits",
]
