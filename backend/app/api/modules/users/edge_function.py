from __future__ import annotations

import json
import os
from urllib import error as urllib_error
from urllib import request as urllib_request

from app.domain.errors import AppError

from .helpers import generate_provisional_password, normalize_disciplines, normalize_email
from .schemas import CreateUserPayload


def create_user_via_edge_function(payload: CreateUserPayload, auth_token: str) -> tuple[str, str]:
    supabase_url = os.getenv("SUPABASE_URL", "").rstrip("/")
    service_role_key = os.getenv("SUPABASE_SERVICE_ROLE_KEY") or os.getenv("SUPABASE_KEY")

    if not supabase_url or not service_role_key:
        raise AppError(
            message="SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY não configurados no backend",
            status_code=500,
            error_code="INTERNAL_ERROR",
        )

    function_url = f"{supabase_url}/functions/v1/create-user"
    request_body = {
        "name": payload.name.strip(),
        "email": normalize_email(payload.email),
        "phone": (payload.phone or "").strip() or None,
        "address": (payload.address or "").strip() or None,
        "profile": payload.profile,
        "municipalityId": payload.municipalityId,
        "schoolId": (payload.schoolId or "").strip() or None,
        "schoolName": (payload.schoolName or "").strip() or None,
        "authorizedDisciplines": normalize_disciplines(payload.authorizedDisciplines),
        "provisionalPassword": payload.provisionalPassword or generate_provisional_password(),
    }

    raw = json.dumps(request_body).encode("utf-8")
    req = urllib_request.Request(function_url, method="POST", data=raw)
    req.add_header("Content-Type", "application/json")
    req.add_header("apikey", service_role_key)
    req.add_header("Authorization", f"Bearer {auth_token}")

    try:
        with urllib_request.urlopen(req, timeout=30) as response:
            body = response.read().decode("utf-8")
            payload_data = json.loads(body)
    except urllib_error.HTTPError as exc:
        error_payload = exc.read().decode("utf-8") if exc.fp else ""
        try:
            parsed = json.loads(error_payload) if error_payload else {}
        except json.JSONDecodeError:
            parsed = {}

        message = parsed.get("error") or parsed.get("message") or f"Erro na Edge Function create-user ({exc.code})"
        status_code = exc.code if exc.code in (400, 401, 403, 404, 409) else 500
        raise AppError(message=message, status_code=status_code, error_code="BAD_REQUEST")

    user_id = payload_data.get("userId")
    provisional_password = payload_data.get("provisionalPassword")

    if not user_id or not provisional_password:
        raise AppError(message="Resposta inválida da Edge Function create-user", status_code=500, error_code="INTERNAL_ERROR")

    return str(user_id), str(provisional_password)
