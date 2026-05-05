from __future__ import annotations

import secrets
import string
from typing import Any

from app.api.null_safety import (
    get_or_raise,
    require_not_none,
    extract_response_error_strict,
)


def normalize_email(email: str) -> str:
    return email.strip().lower()


def normalize_disciplines(values: list[str] | None) -> list[str]:
    return sorted({(value or "").strip() for value in (values or []) if (value or "").strip()})


def generate_provisional_password(length: int = 12) -> str:
    chars = string.ascii_letters + string.digits + "!@#$%"
    return "".join(secrets.choice(chars) for _ in range(length))


def extract_response_data(response: Any) -> Any:
    """Extract data from response, raising error if data is None."""
    if hasattr(response, "data"):
        data = response.data
    elif isinstance(response, dict):
        data = response.get("data")
    else:
        data = None

    return require_not_none(data, "response.data", "extract_response_data")


def extract_response_error(response: Any) -> str | None:
    """
    Extract error message from response, or None if no error.
    (Unchanged - this function properly returns None when no error exists)
    """
    return extract_response_error_strict(response)


def map_user_row(row: dict[str, Any]) -> dict[str, Any]:
    """Map database user row to API response, with strict field validation."""
    # Validate required fields exist and are not None
    user_id = get_or_raise(row, "id", "user ID", "map_user_row")
    email = get_or_raise(row, "email", "email", "map_user_row")
    profile = get_or_raise(row, "tipo_perfil", "profile type", "map_user_row")

    # Extract optional disciplines
    disciplines = row.get("professor_disciplina_autorizada") or []

    return {
        "id": user_id,
        "name": row.get("nome"),
        "email": email,
        "phone": row.get("telefone"),
        "address": row.get("endereco"),
        "profile": profile,
        "municipalityId": row.get("municipio_id"),
        "active": row.get("ativo"),
        "mustChangePassword": row.get("senha_provisoria"),
        "authorizedDisciplines": [
            {"name": item.get("nome")} for item in disciplines if item.get("nome")
        ],
    }
