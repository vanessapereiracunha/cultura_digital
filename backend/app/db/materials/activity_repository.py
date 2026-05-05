from __future__ import annotations

from typing import Any

from app.db.supabase import supabase

from .shared import (
    as_dict,
    as_list,
    as_str_list,
    extract_response_error,
    normalize_alternative,
    normalize_alternatives,
    pick_str,
    resolve_correct,
)


async def save_activity(unit_id: str, activity: Any) -> str:
    activity_data = as_dict(activity)
    title = pick_str(activity_data, "title", "titulo")
    if not title:
        raise ValueError("Campo 'title' ausente na resposta da atividade")

    bncc_skills = as_str_list(
        activity_data.get("bnccSkills")
        or activity_data.get("bncc_skills")
        or activity_data.get("habilidades_bncc")
    )
    questions = as_list(activity_data.get("questions") or activity_data.get("questoes"))

    atividade_payload = {
        "unidade_id": unit_id,
        "titulo": title,
        "objetivo": pick_str(activity_data, "objective", "objetivo"),
        "conteudo": pick_str(activity_data, "content", "conteudo"),
        "status": "andamento",
    }

    existing = get_latest_activity(unit_id)
    if existing:
        atividade_id = existing["id"]
        update_activity(atividade_id, atividade_payload)
    else:
        response = supabase.table("atividade_avaliativa").insert(atividade_payload).execute()
        if not response.data:
            raise Exception(f"Failed to insert activity: {extract_response_error(response) or 'sem detalhes'}")
        atividade_id = response.data[0]["id"]

    replace_activity_bncc(atividade_id, bncc_skills)
    replace_activity_questions(atividade_id, questions)
    return atividade_id


def get_latest_activity(unit_id: str) -> dict | None:
    response = (
        supabase.table("atividade_avaliativa")
        .select("*")
        .eq("unidade_id", unit_id)
        .order("data_geracao", desc=True)
        .limit(1)
        .execute()
    )
    if not response.data:
        return None
    return response.data[0]


def get_activity_bncc(activity_id: str) -> list[str]:
    response = (
        supabase.table("atividade_bncc_skill")
        .select("codigo_habilidade")
        .eq("atividade_id", activity_id)
        .execute()
    )
    return [
        row["codigo_habilidade"]
        for row in (response.data or [])
        if isinstance(row.get("codigo_habilidade"), str)
    ]


def get_activity_questions(activity_id: str) -> list[dict]:
    questions_response = (
        supabase.table("atividade_questao")
        .select("id, enunciado, ordem")
        .eq("atividade_id", activity_id)
        .order("ordem")
        .execute()
    )

    questions: list[dict] = []
    for question_row in (questions_response.data or []):
        alternatives_response = (
            supabase.table("questao_alternativa")
            .select("texto, eh_correta, ordem")
            .eq("questao_id", question_row["id"])
            .order("ordem")
            .execute()
        )
        alternatives_raw = [
            alt["texto"]
            for alt in (alternatives_response.data or [])
            if isinstance(alt.get("texto"), str)
        ]
        alternatives = normalize_alternatives(alternatives_raw)

        correct = ""
        for alt in (alternatives_response.data or []):
            if alt.get("eh_correta"):
                correct = normalize_alternative(alt.get("texto") or "")
                break

        if not correct and alternatives:
            correct = alternatives[0]

        questions.append(
            {
                "enunciado": question_row.get("enunciado") or "",
                "alternativas": alternatives,
                "correta": correct,
            }
        )

    return questions


def get_activity_by_id(activity_id: str) -> dict | None:
    response = (
        supabase.table("atividade_avaliativa")
        .select("*")
        .eq("id", activity_id)
        .limit(1)
        .execute()
    )
    if not response.data:
        return None
    return response.data[0]


def update_activity(activity_id: str, payload: dict, expected_updated_at: str | None = None) -> dict:
    if expected_updated_at:
        current = get_activity_by_id(activity_id)
        if not current:
            raise RuntimeError("Atividade não encontrada para atualização")
        if str(current.get("updated_at")) != expected_updated_at:
            raise RuntimeError("CONFLICT_UPDATED_AT")

    response = supabase.table("atividade_avaliativa").update(payload).eq("id", activity_id).execute()
    error_message = extract_response_error(response)
    if error_message:
        raise RuntimeError(f"DB_ERROR:{error_message}")

    updated = get_activity_by_id(activity_id)
    if not updated:
        raise RuntimeError("Atividade não encontrada para atualização")

    return updated


def replace_activity_bncc(activity_id: str, skills: list[str]) -> None:
    supabase.table("atividade_bncc_skill").delete().eq("atividade_id", activity_id).execute()
    clean_skills = [skill.strip() for skill in skills if isinstance(skill, str) and skill.strip()]
    if not clean_skills:
        return

    supabase.table("atividade_bncc_skill").insert(
        [{"atividade_id": activity_id, "codigo_habilidade": skill} for skill in clean_skills]
    ).execute()


def replace_activity_questions(activity_id: str, questions: list[dict]) -> None:
    supabase.table("atividade_questao").delete().eq("atividade_id", activity_id).execute()
    for question_index, question in enumerate(questions):
        enunciado = pick_str(question, "enunciado", "statement", "question")
        if not enunciado:
            continue

        inserted_question = (
            supabase.table("atividade_questao")
            .insert({"atividade_id": activity_id, "enunciado": enunciado, "ordem": question_index + 1})
            .execute()
        )
        if not inserted_question.data:
            continue

        question_id = inserted_question.data[0]["id"]
        alternatives = as_str_list(question.get("alternativas") or question.get("options") or question.get("choices"))
        alternatives = normalize_alternatives(alternatives)
        if not alternatives:
            continue

        correct_raw = pick_str(question, "correta", "correct", "answer")
        correct = resolve_correct(alternatives, correct_raw)

        supabase.table("questao_alternativa").insert(
            [
                {
                    "questao_id": question_id,
                    "texto": alt,
                    "eh_correta": alt == correct,
                    "ordem": alt_index + 1,
                }
                for alt_index, alt in enumerate(alternatives)
            ]
        ).execute()


def delete_activity(activity_id: str) -> None:
    supabase.table("atividade_avaliativa").delete().eq("id", activity_id).execute()


def set_activity_status(activity_id: str, status: str) -> None:
    supabase.table("atividade_avaliativa").update({"status": status}).eq("id", activity_id).execute()
