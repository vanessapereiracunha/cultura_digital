from __future__ import annotations

from datetime import datetime


def current_month_start() -> str:
    now = datetime.utcnow()
    return f"{now.year}-{str(now.month).zfill(2)}-01"


def limit_tipo_by_material() -> dict[str, str]:
    return {
        "unidade": "unidade_ia",
        "plano": "plano",
        "atividade": "atividade",
        "slide": "slide",
    }


def material_by_limit_tipo() -> dict[str, str]:
    return {
        "unidade_ia": "unidade",
        "plano": "plano",
        "atividade": "atividade",
        "slide": "slide",
    }


def calculate_type_limits(total_credits: int, costs: dict[str, int]) -> dict[str, int]:
    materials = ["unidade", "plano", "atividade", "slide"]
    credits_per_type = total_credits // len(materials)
    result: dict[str, int] = {}
    for material in materials:
        cost = int(costs.get(material, 1) or 1)
        result[material] = credits_per_type // cost if cost > 0 else 0
    return result


def normalize_material_limits(limits: dict[str, int]) -> dict[str, int]:
    return {
        "unidade": int(limits.get("unidade") or 0),
        "plano": int(limits.get("plano") or 0),
        "atividade": int(limits.get("atividade") or 0),
        "slide": int(limits.get("slide") or 0),
    }
