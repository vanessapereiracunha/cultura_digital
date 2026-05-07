from __future__ import annotations

import logging

from app.api.router_helpers import extract_response_data
from app.db.materials_persistence import MaterialsPersistence
from app.db.supabase import supabase
from app.domain.errors import AppError
from app.infrastructure.material_pdf_exporter import activity_to_pdf_bytes
from app.api.modules.municipalities.service import get_letterhead_local_path
from app.models.activity import ActivityRequest, ActivityResponse
from app.services.activity import ActivityService

logger = logging.getLogger("uvicorn")


def _resolve_municipality_id_from_unit(unit_id: str) -> str | None:
    unit_response = (
        supabase.table("unidades")
        .select("disciplina_id")
        .eq("id", unit_id)
        .limit(1)
        .execute()
    )
    unit_rows = extract_response_data(unit_response) or []
    if not unit_rows:
        return None
    disciplina_id = unit_rows[0].get("disciplina_id")
    if not isinstance(disciplina_id, str) or not disciplina_id.strip():
        return None

    disciplina_response = (
        supabase.table("disciplinas")
        .select("professor_id")
        .eq("id", disciplina_id)
        .limit(1)
        .execute()
    )
    disciplina_rows = extract_response_data(disciplina_response) or []
    if not disciplina_rows:
        return None
    professor_id = disciplina_rows[0].get("professor_id")
    if not isinstance(professor_id, str) or not professor_id.strip():
        return None

    professor_response = (
        supabase.table("professor")
        .select("escola_id")
        .eq("usuario_id", professor_id)
        .limit(1)
        .execute()
    )
    professor_rows = extract_response_data(professor_response) or []
    escola_id = professor_rows[0].get("escola_id") if professor_rows else None

    if isinstance(escola_id, str) and escola_id.strip():
        escola_response = (
            supabase.table("escola")
            .select("municipio_id")
            .eq("id", escola_id)
            .limit(1)
            .execute()
        )
        escola_rows = extract_response_data(escola_response) or []
        municipio_id = escola_rows[0].get("municipio_id") if escola_rows else None
        if isinstance(municipio_id, str) and municipio_id.strip():
            return municipio_id

    usuario_response = (
        supabase.table("usuario")
        .select("municipio_id")
        .eq("id", professor_id)
        .limit(1)
        .execute()
    )
    usuario_rows = extract_response_data(usuario_response) or []
    municipio_id = usuario_rows[0].get("municipio_id") if usuario_rows else None
    if not isinstance(municipio_id, str) or not municipio_id.strip():
        return None
    return municipio_id


def _resolve_pdf_context_from_unit(unit_id: str) -> dict[str, str | None]:
    unit_response = (
        supabase.table("unidades")
        .select("disciplina_id")
        .eq("id", unit_id)
        .limit(1)
        .execute()
    )
    unit_rows = extract_response_data(unit_response) or []
    if not unit_rows:
        return {}
    disciplina_id = unit_rows[0].get("disciplina_id")
    if not isinstance(disciplina_id, str) or not disciplina_id.strip():
        return {}

    disciplina_response = (
        supabase.table("disciplinas")
        .select("nome, professor_id")
        .eq("id", disciplina_id)
        .limit(1)
        .execute()
    )
    disciplina_rows = extract_response_data(disciplina_response) or []
    if not disciplina_rows:
        return {}
    professor_id = disciplina_rows[0].get("professor_id")
    discipline_name = disciplina_rows[0].get("nome")

    professor_name: str | None = None
    municipality_id: str | None = None
    if isinstance(professor_id, str) and professor_id.strip():
        usuario_response = (
            supabase.table("usuario")
            .select("nome, municipio_id")
            .eq("id", professor_id)
            .limit(1)
            .execute()
        )
        usuario_rows = extract_response_data(usuario_response) or []
        professor_name = usuario_rows[0].get("nome") if usuario_rows else None
        municipio_id = usuario_rows[0].get("municipio_id") if usuario_rows else None
        if isinstance(municipio_id, str) and municipio_id.strip():
            municipality_id = municipio_id
        else:
            municipality_id = _resolve_municipality_id_from_unit(unit_id)

    municipality_name: str | None = None
    municipality_state: str | None = None
    if isinstance(municipality_id, str) and municipality_id.strip():
        municipio_response = (
            supabase.table("municipio")
            .select("nome, uf")
            .eq("id", municipality_id)
            .limit(1)
            .execute()
        )
        municipio_rows = extract_response_data(municipio_response) or []
        if municipio_rows:
            municipality_name = municipio_rows[0].get("nome")
            municipality_state = municipio_rows[0].get("uf")

    return {
        "disciplineName": str(discipline_name or "").strip() or None,
        "teacherName": str(professor_name or "").strip() or None,
        "municipalityId": municipality_id if isinstance(municipality_id, str) and municipality_id.strip() else None,
        "municipalityName": str(municipality_name or "").strip() or None,
        "municipalityState": str(municipality_state or "").strip() or None,
    }


async def generate_activity_data(request: ActivityRequest) -> dict:
    logger.info(f"Generating activity for: {request.unitName} ({request.unitId})")
    response = await ActivityService.generate(request)

    try:
        atividade_id = await MaterialsPersistence.save_activity(
            unit_id=request.unitId,
            activity=response.content,
        )
        response.id = atividade_id
        response.status = "andamento"
    except Exception as exc:
        raise AppError(
            message=f"Falha ao salvar atividade no banco: {str(exc)}",
            status_code=500,
            error_code="INTERNAL_ERROR",
        )

    return response.model_dump()


def get_activity_data(unit_id: str) -> dict:
    try:
        row = MaterialsPersistence.get_latest_activity(unit_id)
        if not row:
            return {"id": None, "content": {}}

        bncc_skills = MaterialsPersistence.get_activity_bncc(row["id"])
        questions = MaterialsPersistence.get_activity_questions(row["id"])

        activity_data = ActivityResponse(
            id=row["id"],
            status=row.get("status"),
            updatedAt=row.get("updated_at"),
            content={
                "title": row["titulo"],
                "objective": row["objetivo"],
                "content": row["conteudo"],
                "bnccSkills": bncc_skills,
                "questions": questions,
            },
        )
        return activity_data.model_dump()
    except Exception as exc:
        logger.error(f"Error retrieving activity: {str(exc)}")
        return {"id": None, "content": {}}


def update_activity_data(activity_id: str, payload) -> dict:
    try:
        updated = MaterialsPersistence.update_activity(
            activity_id,
            {
                "titulo": payload.title,
                "objetivo": payload.objective,
                "conteudo": payload.content,
                "status": payload.status,
            },
            expected_updated_at=payload.expectedUpdatedAt,
        )
    except RuntimeError as exc:
        if str(exc) == "CONFLICT_UPDATED_AT":
            raise AppError(
                message="A atividade foi atualizada em outra sessão. Recarregue antes de salvar novamente.",
                status_code=409,
                error_code="CONFLICT",
            )
        raise

    MaterialsPersistence.replace_activity_bncc(activity_id, payload.bnccSkills)
    MaterialsPersistence.replace_activity_questions(activity_id, payload.questions)

    response_data = ActivityResponse(
        id=updated["id"],
        status=updated.get("status"),
        updatedAt=updated.get("updated_at"),
        content={
            "title": updated.get("titulo") or "",
            "objective": updated.get("objetivo") or "",
            "content": updated.get("conteudo") or "",
            "bnccSkills": payload.bnccSkills,
            "questions": payload.questions,
        },
    )
    return response_data.model_dump()


def delete_activity_data(activity_id: str) -> dict:
    MaterialsPersistence.delete_activity(activity_id)
    return {"deleted": True, "id": activity_id}


def set_activity_status_data(activity_id: str, status: str) -> dict:
    MaterialsPersistence.set_activity_status(activity_id, status)
    return {"updated": True, "id": activity_id, "status": status}


def get_activity_pdf(activity_id: str, requester_municipality_id: str | None = None) -> tuple[bytes, str, str]:
    row = MaterialsPersistence.get_activity_by_id(activity_id)
    if not row:
        raise AppError("Atividade não encontrada", status_code=404, error_code="NOT_FOUND")

    unit_id = row.get("unidade_id")
    ctx: dict[str, str | None] = {}
    if isinstance(unit_id, str) and unit_id.strip():
        ctx = _resolve_pdf_context_from_unit(unit_id)

    content = {
        "title": row.get("titulo") or "Atividade Avaliativa",
        "objective": row.get("objetivo") or "",
        "content": row.get("conteudo") or "",
        "bnccSkills": MaterialsPersistence.get_activity_bncc(activity_id),
        "questions": MaterialsPersistence.get_activity_questions(activity_id),
        "disciplineName": ctx.get("disciplineName"),
        "teacherName": ctx.get("teacherName"),
        "municipalityName": ctx.get("municipalityName"),
        "municipalityState": ctx.get("municipalityState"),
    }

    municipality_id = ctx.get("municipalityId") or requester_municipality_id

    letterhead_path = get_letterhead_local_path(municipality_id)

    pdf_bytes, renderer = activity_to_pdf_bytes(content, letterhead_path=letterhead_path, logo_path=None)
    return (pdf_bytes, f"atividade_{activity_id}.pdf", renderer)
