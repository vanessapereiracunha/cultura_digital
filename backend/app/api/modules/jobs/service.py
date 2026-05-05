from __future__ import annotations

import os

from fastapi import Request

from app.api.auth_utils import extract_user_id_from_auth_header
from app.domain.errors import AppError


def require_professor_id(http_request: Request) -> str:
    professor_id = extract_user_id_from_auth_header(http_request.headers.get("authorization"))
    if not professor_id:
        raise AppError(
            message="Token de autenticação ausente ou inválido",
            status_code=401,
            error_code="UNAUTHORIZED",
        )
    return professor_id


def validate_manual_process_request(http_request: Request) -> tuple[bool, str]:
    enabled = os.getenv("ENABLE_MANUAL_JOB_PROCESS", "false").lower() == "true"
    if not enabled:
        return False, "Endpoint desabilitado"

    internal_key = os.getenv("INTERNAL_JOB_KEY")
    if not internal_key:
        raise AppError(
            message="Endpoint interno não configurado",
            status_code=503,
            error_code="SERVICE_UNAVAILABLE",
        )

    provided_key = http_request.headers.get("x-internal-key")
    if provided_key != internal_key:
        return False, "Chave interna inválida"

    return True, "ok"
