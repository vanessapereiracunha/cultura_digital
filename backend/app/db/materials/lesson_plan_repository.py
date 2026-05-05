from __future__ import annotations

from typing import Any

from app.db.supabase import supabase

from .shared import as_dict, as_str_list, extract_response_error, pick_str


async def save_lesson_plan(unit_id: str, lesson_plan: Any) -> str:
    lesson_plan_data = as_dict(lesson_plan)
    titulo = pick_str(lesson_plan_data, "titulo", "title")
    if not titulo:
        raise ValueError("Campo 'titulo' ausente na resposta do plano de aula")

    bncc_refs = as_str_list(
        lesson_plan_data.get("bncc")
        or lesson_plan_data.get("bnccCodes")
        or lesson_plan_data.get("bncc_codes")
    )

    plano_payload = {
        "unidade_id": unit_id,
        "titulo": titulo,
        "duracao": pick_str(lesson_plan_data, "duracao", "duration"),
        "serie_ano": pick_str(lesson_plan_data, "serieAno", "serie_ano", "grade"),
        "objetivos": as_str_list(lesson_plan_data.get("objetivos") or lesson_plan_data.get("objectives")),
        "conteudo_programatico": as_str_list(
            lesson_plan_data.get("conteudoProgramatico")
            or lesson_plan_data.get("conteudo_programatico")
            or lesson_plan_data.get("content")
        ),
        "estrategias_ensino": as_str_list(
            lesson_plan_data.get("estrategiasEnsino")
            or lesson_plan_data.get("estrategias_ensino")
            or lesson_plan_data.get("strategies")
        ),
        "avaliacao": pick_str(lesson_plan_data, "avaliacao", "evaluation"),
        "recursos": as_str_list(lesson_plan_data.get("recursos") or lesson_plan_data.get("resources")),
        "referencias": as_str_list(lesson_plan_data.get("referencias") or lesson_plan_data.get("references")),
        "status": "andamento",
    }

    existing = get_latest_lesson_plan(unit_id)
    if existing:
        plano_id = existing["id"]
        update_lesson_plan(plano_id, plano_payload)
    else:
        response = supabase.table("plano_aula").insert(plano_payload).execute()
        if not response.data:
            raise Exception(f"Failed to insert lesson plan: {extract_response_error(response) or 'sem detalhes'}")
        plano_id = response.data[0]["id"]

    replace_lesson_plan_bncc(plano_id, bncc_refs)
    return plano_id


def get_latest_lesson_plan(unit_id: str) -> dict | None:
    response = (
        supabase.table("plano_aula")
        .select("*")
        .eq("unidade_id", unit_id)
        .order("data_geracao", desc=True)
        .limit(1)
        .execute()
    )
    if not response.data:
        return None
    return response.data[0]


def get_lesson_plan_bncc(plan_id: str) -> list[str]:
    response = (
        supabase.table("plano_aula_bncc_ref")
        .select("codigo")
        .eq("plano_id", plan_id)
        .execute()
    )
    return [row["codigo"] for row in (response.data or []) if isinstance(row.get("codigo"), str)]


def get_lesson_plan_by_id(plan_id: str) -> dict | None:
    response = (
        supabase.table("plano_aula")
        .select("*")
        .eq("id", plan_id)
        .limit(1)
        .execute()
    )
    if not response.data:
        return None
    return response.data[0]


def update_lesson_plan(plan_id: str, payload: dict, expected_updated_at: str | None = None) -> dict:
    if expected_updated_at:
        current = get_lesson_plan_by_id(plan_id)
        if not current:
            raise RuntimeError("Plano de aula não encontrado para atualização")
        if str(current.get("updated_at")) != expected_updated_at:
            raise RuntimeError("CONFLICT_UPDATED_AT")

    response = supabase.table("plano_aula").update(payload).eq("id", plan_id).execute()
    error_message = extract_response_error(response)
    if error_message:
        raise RuntimeError(f"DB_ERROR:{error_message}")

    updated = get_lesson_plan_by_id(plan_id)
    if not updated:
        raise RuntimeError("Plano de aula não encontrado para atualização")

    return updated


def replace_lesson_plan_bncc(plan_id: str, codes: list[str]) -> None:
    supabase.table("plano_aula_bncc_ref").delete().eq("plano_id", plan_id).execute()
    clean_codes = sorted({code.strip() for code in codes if isinstance(code, str) and code.strip()})
    if not clean_codes:
        return

    supabase.table("plano_aula_bncc_ref").insert(
        [{"plano_id": plan_id, "codigo": code} for code in clean_codes]
    ).execute()


def delete_lesson_plan(plan_id: str) -> None:
    supabase.table("plano_aula").delete().eq("id", plan_id).execute()


def set_lesson_plan_status(plan_id: str, status: str) -> None:
    supabase.table("plano_aula").update({"status": status}).eq("id", plan_id).execute()
