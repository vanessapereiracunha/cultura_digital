from __future__ import annotations

from datetime import datetime
from typing import Any

from app.api.router_helpers import (
    ensure_subject_visibility,
    extract_response_data,
    extract_response_error,
    get_user_row,
)
from app.db.supabase import supabase
from app.domain.errors import AppError, NotFoundError
from app.models.unit import UnitSuggestionRequest
from app.services.unit import UnitService


def normalize_bncc_codes(codes: list[str] | None) -> list[str]:
    if not codes:
        return []
    seen: set[str] = set()
    normalized: list[str] = []
    for code in codes:
        if not isinstance(code, str):
            continue
        clean = code.strip().upper()
        if not clean or clean in seen:
            continue
        seen.add(clean)
        normalized.append(clean)
    return normalized


def replace_unit_bncc_refs(unit_id: str, codes: list[str] | None) -> list[str]:
    normalized_codes = normalize_bncc_codes(codes)

    current_response = (
        supabase.table("unidade_bncc_ref")
        .select("codigo")
        .eq("unidade_id", unit_id)
        .execute()
    )
    current_error = extract_response_error(current_response)
    if current_error:
        raise AppError(message=current_error, status_code=400, error_code="BAD_REQUEST")

    current_rows = extract_response_data(current_response) or []
    current_codes = {
        str(row.get("codigo")).strip().upper()
        for row in current_rows
        if isinstance(row.get("codigo"), str) and row.get("codigo").strip()
    }
    target_codes = set(normalized_codes)

    codes_to_add = [code for code in normalized_codes if code not in current_codes]
    codes_to_remove = sorted(current_codes - target_codes)

    if codes_to_add:
        insert_response = supabase.table("unidade_bncc_ref").insert(
            [{"unidade_id": unit_id, "codigo": code} for code in codes_to_add]
        ).execute()
        insert_error = extract_response_error(insert_response)
        if insert_error:
            raise AppError(message=insert_error, status_code=400, error_code="BAD_REQUEST")

    if codes_to_remove:
        delete_response = (
            supabase.table("unidade_bncc_ref")
            .delete()
            .eq("unidade_id", unit_id)
            .in_("codigo", codes_to_remove)
            .execute()
        )
        delete_error = extract_response_error(delete_response)
        if delete_error:
            raise AppError(message=delete_error, status_code=400, error_code="BAD_REQUEST")

    return normalized_codes


def get_bncc_refs_by_unit_ids(unit_ids: list[str]) -> dict[str, list[str]]:
    if not unit_ids:
        return {}

    response = (
        supabase.table("unidade_bncc_ref")
        .select("unidade_id, codigo")
        .in_("unidade_id", unit_ids)
        .order("criado_em")
        .execute()
    )
    error_message = extract_response_error(response)
    if error_message:
        raise AppError(message=error_message, status_code=400, error_code="BAD_REQUEST")

    mapping: dict[str, list[str]] = {}
    for row in (extract_response_data(response) or []):
        unit_id = row.get("unidade_id")
        code = row.get("codigo")
        if not unit_id or not isinstance(code, str):
            continue
        mapping.setdefault(unit_id, []).append(code)

    return mapping


def get_subject_or_404(subject_id: str) -> dict[str, Any]:
    response = (
        supabase.table("disciplinas")
        .select("*")
        .eq("id", subject_id)
        .limit(1)
        .execute()
    )
    error_message = extract_response_error(response)
    if error_message:
        raise AppError(message=error_message, status_code=400, error_code="BAD_REQUEST")
    data = extract_response_data(response) or []
    if not data:
        raise NotFoundError("Disciplina não encontrada")
    return data[0]


def get_unit_or_404(unit_id: str) -> dict[str, Any]:
    response = (
        supabase.table("unidades")
        .select("*")
        .eq("id", unit_id)
        .limit(1)
        .execute()
    )
    error_message = extract_response_error(response)
    if error_message:
        raise AppError(message=error_message, status_code=400, error_code="BAD_REQUEST")
    data = extract_response_data(response) or []
    if not data:
        raise NotFoundError("Unidade não encontrada")
    return data[0]


def ensure_subject_access(requester: dict[str, Any], subject_id: str) -> dict[str, Any]:
    subject = get_subject_or_404(subject_id)
    professor_row = get_user_row(subject["professor_id"])
    ensure_subject_visibility(requester, professor_row)
    return subject


def ensure_unit_access(requester: dict[str, Any], unit_id: str) -> tuple[dict[str, Any], dict[str, Any]]:
    unit = get_unit_or_404(unit_id)
    subject = ensure_subject_access(requester, unit["disciplina_id"])
    return unit, subject


def pick_latest_status_by_unit(rows: list[dict[str, Any]]) -> dict[str, str]:
    latest: dict[str, tuple[str, float]] = {}
    for row in rows:
        unit_id = row.get("unidade_id")
        status = row.get("status")
        generated_at = row.get("data_geracao")
        if not unit_id or not status or not generated_at:
            continue
        timestamp = datetime.fromisoformat(str(generated_at).replace("Z", "+00:00")).timestamp()
        previous = latest.get(unit_id)
        if previous is None or timestamp > previous[1]:
            latest[unit_id] = (status, timestamp)
    return {unit_id: value[0] for unit_id, value in latest.items()}


def aggregate_unit_status(statuses: tuple[str, str, str]) -> str:
    if all(status == "concluida" for status in statuses):
        return "concluida"
    if any(status == "concluida" for status in statuses):
        return "andamento"
    return "pendente"


async def suggest_units_for_subject(subject_id: str, subject: dict[str, Any]) -> list[dict[str, Any]]:
    request_payload = UnitSuggestionRequest(
        subjectId=subject_id,
        subjectName=subject.get("nome", ""),
        serieAno=subject.get("serie", ""),
        area=subject.get("area_ensino", ""),
    )

    response = await UnitService.suggest_units(request_payload)
    now = datetime.utcnow().isoformat()

    return [
        {
            "id": f"ai-{int(datetime.utcnow().timestamp() * 1000)}-{idx}",
            "disciplina_id": subject_id,
            "tema": unit.nome,
            "descricao": unit.descricao,
            "gerado_ia": True,
            "criado_em": now,
            "atualizado_em": now,
        }
        for idx, unit in enumerate(response.sugestoes)
    ]


def get_status_by_unit(unit_ids: list[str], requester: dict[str, Any]) -> dict[str, str]:
    units_response = (
        supabase.table("unidades")
        .select("id, disciplina_id")
        .in_("id", unit_ids)
        .execute()
    )
    units_error = extract_response_error(units_response)
    if units_error:
        raise AppError(message=units_error, status_code=400, error_code="BAD_REQUEST")

    unit_rows = extract_response_data(units_response) or []
    discipline_ids = sorted({row.get("disciplina_id") for row in unit_rows if row.get("disciplina_id")})

    if discipline_ids:
        subjects_response = (
            supabase.table("disciplinas")
            .select("id, professor_id")
            .in_("id", discipline_ids)
            .execute()
        )
        subjects_error = extract_response_error(subjects_response)
        if subjects_error:
            raise AppError(message=subjects_error, status_code=400, error_code="BAD_REQUEST")

        subjects_rows = extract_response_data(subjects_response) or []
        professor_ids = sorted({row.get("professor_id") for row in subjects_rows if row.get("professor_id")})
        users_by_id: dict[str, dict[str, Any]] = {}

        if professor_ids:
            users_response = (
                supabase.table("usuario")
                .select("id, tipo_perfil, municipio_id, ativo")
                .in_("id", professor_ids)
                .execute()
            )
            users_error = extract_response_error(users_response)
            if users_error:
                raise AppError(message=users_error, status_code=400, error_code="BAD_REQUEST")
            users_by_id = {
                str(row.get("id")): row
                for row in (extract_response_data(users_response) or [])
                if row.get("id")
            }

        for subject in subjects_rows:
            professor_id = str(subject.get("professor_id") or "")
            professor_row = users_by_id.get(professor_id)
            if not professor_row:
                raise NotFoundError("Usuário não encontrado")
            ensure_subject_visibility(requester, professor_row)

    plano_response = (
        supabase.table("plano_aula")
        .select("unidade_id, status, data_geracao")
        .in_("unidade_id", unit_ids)
        .execute()
    )
    atividade_response = (
        supabase.table("atividade_avaliativa")
        .select("unidade_id, status, data_geracao")
        .in_("unidade_id", unit_ids)
        .execute()
    )
    slide_response = (
        supabase.table("slide")
        .select("unidade_id, status, data_geracao")
        .in_("unidade_id", unit_ids)
        .execute()
    )

    for response in (plano_response, atividade_response, slide_response):
        response_error = extract_response_error(response)
        if response_error:
            raise AppError(message=response_error, status_code=400, error_code="BAD_REQUEST")

    plano_by_unit = pick_latest_status_by_unit(extract_response_data(plano_response) or [])
    atividade_by_unit = pick_latest_status_by_unit(extract_response_data(atividade_response) or [])
    slide_by_unit = pick_latest_status_by_unit(extract_response_data(slide_response) or [])

    status_by_unit: dict[str, str] = {}
    for unit_id in unit_ids:
        statuses = (
            plano_by_unit.get(unit_id, "pendente"),
            atividade_by_unit.get(unit_id, "pendente"),
            slide_by_unit.get(unit_id, "pendente"),
        )
        status_by_unit[unit_id] = aggregate_unit_status(statuses)

    return status_by_unit