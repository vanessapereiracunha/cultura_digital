from __future__ import annotations

from fastapi import Request

from app.api.auth_utils import extract_user_id_from_auth_header
from app.db.supabase import supabase
from app.domain.errors import ForbiddenError, UnauthorizedError

from .helpers import extract_response_data


def get_request_auth_token(http_request: Request) -> str:
    auth_header = http_request.headers.get("authorization") or http_request.headers.get("Authorization")
    if not auth_header or not auth_header.lower().startswith("bearer "):
        raise UnauthorizedError("Token de autenticação ausente ou inválido")

    token = auth_header[7:].strip()
    if not token:
        raise UnauthorizedError("Token de autenticação ausente ou inválido")
    return token


def get_requester_context(http_request: Request) -> dict[str, object]:
    requester_id = extract_user_id_from_auth_header(http_request.headers.get("authorization"))
    if not requester_id:
        raise UnauthorizedError("Token de autenticação ausente ou inválido")

    response = (
        supabase.table("usuario")
        .select("id, tipo_perfil, municipio_id, ativo")
        .eq("id", requester_id)
        .limit(1)
        .execute()
    )
    data = extract_response_data(response)

    if not data:
        raise ForbiddenError("Usuário autenticado sem perfil cadastrado")

    row = data[0]
    if row.get("ativo") is False:
        raise ForbiddenError("Usuário desativado. Entre em contato com o administrador.")

    return {
        "id": row.get("id"),
        "profile": row.get("tipo_perfil"),
        "municipalityId": row.get("municipio_id"),
        "active": row.get("ativo"),
    }


def ensure_ipaags(requester: dict[str, object]) -> None:
    if requester.get("profile") != "ipaags":
        raise ForbiddenError("Sem permissão para executar esta ação")
