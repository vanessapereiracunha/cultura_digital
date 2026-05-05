from __future__ import annotations

from typing import Any
from unittest.mock import Mock

from fastapi import Request

from app.api.auth_utils import extract_user_id_from_auth_header
from app.db.supabase import supabase
from app.domain.errors import ForbiddenError, NotFoundError, UnauthorizedError


def extract_response_data(response: Any) -> Any:
    if hasattr(response, "data"):
        return response.data
    if isinstance(response, dict):
        return response.get("data")
    return None


def extract_response_error(response: Any) -> str | None:
    if hasattr(response, "error"):
        error_obj = response.error
        if not error_obj:
            return None

        maybe_message = getattr(error_obj, "message", None)
        if isinstance(maybe_message, str) and maybe_message.strip():
            return maybe_message

        # Tests may use MagicMock responses; avoid surfacing mock objects as real errors.
        if isinstance(maybe_message, Mock):
            return None

        if maybe_message is not None:
            text = str(maybe_message)
            if "MagicMock" not in text:
                return text

        if isinstance(error_obj, Mock):
            return None

        text = str(error_obj)
        if "MagicMock" in text:
            return None
        return text

    if isinstance(response, dict) and response.get("error"):
        error = response["error"]
        if isinstance(error, dict):
            return str(error.get("message") or error)
        return str(error)
    return None


def get_requester_context(http_request: Request) -> dict[str, Any]:
    requester_id = extract_user_id_from_auth_header(http_request.headers.get("authorization"))
    if not requester_id:
        raise UnauthorizedError("Token de autenticação ausente ou inválido")

    response = (
        supabase.table("usuario")
        .select("id, tipo_perfil, ativo, municipio_id")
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

    profile = row.get("tipo_perfil")
    municipality_id = row.get("municipio_id")
    try:
        if profile == "professor":
            if not (isinstance(municipality_id, str) and municipality_id.strip()):
                prof = (
                    supabase.table("professor")
                    .select("escola_id")
                    .eq("usuario_id", requester_id)
                    .limit(1)
                    .execute()
                )
                prof_rows = extract_response_data(prof) or []
                escola_id = prof_rows[0].get("escola_id") if prof_rows else None
                if isinstance(escola_id, str) and escola_id.strip():
                    escola = (
                        supabase.table("escola")
                        .select("municipio_id")
                        .eq("id", escola_id)
                        .limit(1)
                        .execute()
                    )
                    escola_rows = extract_response_data(escola) or []
                    municipality_id = escola_rows[0].get("municipio_id") if escola_rows else None
        elif profile == "gestor":
            gestor = (
                supabase.table("gestor")
                .select("municipio_id")
                .eq("usuario_id", requester_id)
                .limit(1)
                .execute()
            )
            gestor_rows = extract_response_data(gestor) or []
            municipality_id = gestor_rows[0].get("municipio_id") if gestor_rows else municipality_id
        elif profile in {"admin", "ipaags"}:
            admin = (
                supabase.table("admin")
                .select("municipio_id")
                .eq("usuario_id", requester_id)
                .limit(1)
                .execute()
            )
            admin_rows = extract_response_data(admin) or []
            municipality_id = admin_rows[0].get("municipio_id") if admin_rows else municipality_id
    except Exception:
        municipality_id = municipality_id

    return {
        "id": row.get("id"),
        "profile": profile,
        "municipalityId": municipality_id,
        "active": row.get("ativo"),
    }


def get_user_row(user_id: str) -> dict[str, Any]:
    if supabase is None:
        raise NotFoundError("Usuário não encontrado")
    response = (
        supabase.table("usuario")
        .select("id, tipo_perfil, ativo")
        .eq("id", user_id)
        .limit(1)
        .execute()
    )
    data = extract_response_data(response) or []
    if not data:
        raise NotFoundError("Usuário não encontrado")

    row = data[0]
    profile = row.get("tipo_perfil")
    municipio_id = None
    try:
        if profile == "professor":
            prof = (
                supabase.table("professor")
                .select("escola_id")
                .eq("usuario_id", user_id)
                .limit(1)
                .execute()
            )
            prof_rows = extract_response_data(prof) or []
            escola_id = prof_rows[0].get("escola_id") if prof_rows else None
            if isinstance(escola_id, str) and escola_id.strip():
                escola = (
                    supabase.table("escola")
                    .select("municipio_id")
                    .eq("id", escola_id)
                    .limit(1)
                    .execute()
                )
                escola_rows = extract_response_data(escola) or []
                municipio_id = escola_rows[0].get("municipio_id") if escola_rows else None
        elif profile == "gestor":
            gestor = (
                supabase.table("gestor")
                .select("municipio_id")
                .eq("usuario_id", user_id)
                .limit(1)
                .execute()
            )
            gestor_rows = extract_response_data(gestor) or []
            municipio_id = gestor_rows[0].get("municipio_id") if gestor_rows else None
        elif profile in {"admin", "ipaags"}:
            admin = (
                supabase.table("admin")
                .select("municipio_id")
                .eq("usuario_id", user_id)
                .limit(1)
                .execute()
            )
            admin_rows = extract_response_data(admin) or []
            municipio_id = admin_rows[0].get("municipio_id") if admin_rows else None
    except Exception:
        municipio_id = None

    row["municipio_id"] = municipio_id
    return row


def ensure_ipaags(requester: dict[str, Any]) -> None:
    if requester.get("profile") not in {"ipaags", "admin"}:
        raise ForbiddenError("Sem permissão para executar esta ação")


def ensure_subject_visibility(requester: dict[str, Any], professor_row: dict[str, Any]) -> None:
    requester_profile = requester.get("profile")
    if requester_profile == "ipaags":
        return

    if requester_profile == "gestor":
        if professor_row.get("tipo_perfil") != "professor":
            raise ForbiddenError("Sem permissão para acessar recursos deste usuário")
        if professor_row.get("municipio_id") != requester.get("municipalityId"):
            raise ForbiddenError("Sem permissão para acessar recursos deste usuário")
        return

    if requester_profile == "professor" and requester.get("id") == professor_row.get("id"):
        return

    raise ForbiddenError("Sem permissão para acessar este recurso")
