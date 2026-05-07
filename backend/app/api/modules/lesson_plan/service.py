from __future__ import annotations

import logging

from app.api.router_helpers import extract_response_data
from app.db.materials_persistence import MaterialsPersistence
from app.db.supabase import supabase
from app.domain.errors import AppError
from app.infrastructure.material_pdf_exporter import lesson_plan_to_pdf_bytes
from app.api.modules.municipalities.service import get_letterhead_local_path
from app.models.lesson_plan import LessonPlanRequest, LessonPlanResponse
from app.services.lesson_plan import LessonPlanService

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


async def generate_lesson_plan_data(request: LessonPlanRequest) -> dict:
    response = await LessonPlanService.generate_plan(request)

    try:
        plano_id = await MaterialsPersistence.save_lesson_plan(
            unit_id=request.unitId,
            lesson_plan=response.conteudo,
        )
        response.id = plano_id
        response.status = "andamento"
    except Exception as exc:
        raise AppError(
            message=f"Falha ao salvar plano de aula no banco: {str(exc)}",
            status_code=500,
            error_code="INTERNAL_ERROR",
        )

    return response.model_dump()


def get_lesson_plan_data(unit_id: str) -> dict:
    try:
        row = MaterialsPersistence.get_latest_lesson_plan(unit_id)
        if not row:
            return {"id": None, "conteudo": {}}

        bncc_codes = MaterialsPersistence.get_lesson_plan_bncc(row["id"])
        lesson_plan_data = LessonPlanResponse(
            id=row["id"],
            status=row.get("status"),
            updatedAt=row.get("updated_at"),
            conteudo={
                "titulo": row["titulo"],
                "duracao": row["duracao"],
                "serieAno": row["serie_ano"],
                "objetivos": row["objetivos"] or [],
                "conteudoProgramatico": row["conteudo_programatico"] or [],
                "estrategiasEnsino": row["estrategias_ensino"] or [],
                "bncc": bncc_codes,
                "avaliacao": row["avaliacao"],
                "recursos": row["recursos"] or [],
                "referencias": row["referencias"] or [],
            },
        )
        return lesson_plan_data.model_dump()
    except Exception as exc:
        logger.error(f"Error retrieving lesson plan: {str(exc)}")
        return {"id": None, "conteudo": {}}


def update_lesson_plan_data(plan_id: str, payload) -> dict:
    try:
        updated = MaterialsPersistence.update_lesson_plan(
            plan_id,
            {
                "titulo": payload.titulo,
                "duracao": payload.duracao,
                "serie_ano": payload.serieAno,
                "objetivos": payload.objetivos,
                "conteudo_programatico": payload.conteudoProgramatico,
                "estrategias_ensino": payload.estrategiasEnsino,
                "avaliacao": payload.avaliacao,
                "recursos": payload.recursos,
                "referencias": payload.referencias,
                "status": payload.status,
            },
            expected_updated_at=payload.expectedUpdatedAt,
        )
    except RuntimeError as exc:
        message = str(exc)
        if message == "CONFLICT_UPDATED_AT":
            raise AppError(
                message="O plano de aula foi atualizado em outra sessão. Recarregue antes de salvar novamente.",
                status_code=409,
                error_code="CONFLICT",
            )
        if message == "Plano de aula não encontrado para atualização":
            raise AppError(
                message=message,
                status_code=404,
                error_code="NOT_FOUND",
            )
        if message.startswith("DB_ERROR:"):
            raise AppError(
                message=message.replace("DB_ERROR:", "", 1),
                status_code=400,
                error_code="BAD_REQUEST",
            )
        raise AppError(
            message="Falha inesperada ao atualizar plano de aula.",
            status_code=500,
            error_code="INTERNAL_ERROR",
        )
    except Exception as exc:
        logger.exception("Error updating lesson plan")
        raise AppError(
            message=f"Falha ao atualizar plano de aula: {str(exc)}",
            status_code=500,
            error_code="INTERNAL_ERROR",
        )

    try:
        MaterialsPersistence.replace_lesson_plan_bncc(plan_id, payload.bncc)
    except Exception as exc:
        raise AppError(
            message=f"Falha ao atualizar referências BNCC do plano: {str(exc)}",
            status_code=400,
            error_code="BAD_REQUEST",
        )

    response_data = LessonPlanResponse(
        id=updated["id"],
        status=updated.get("status"),
        updatedAt=updated.get("updated_at"),
        conteudo={
            "titulo": updated.get("titulo") or "",
            "duracao": updated.get("duracao") or "",
            "serieAno": updated.get("serie_ano") or "",
            "objetivos": updated.get("objetivos") or [],
            "conteudoProgramatico": updated.get("conteudo_programatico") or [],
            "estrategiasEnsino": updated.get("estrategias_ensino") or [],
            "bncc": payload.bncc,
            "avaliacao": updated.get("avaliacao") or "",
            "recursos": updated.get("recursos") or [],
            "referencias": updated.get("referencias") or [],
        },
    )
    return response_data.model_dump()


def delete_lesson_plan_data(plan_id: str) -> dict:
    MaterialsPersistence.delete_lesson_plan(plan_id)
    return {"deleted": True, "id": plan_id}


def set_lesson_plan_status_data(plan_id: str, status: str) -> dict:
    MaterialsPersistence.set_lesson_plan_status(plan_id, status)
    return {"updated": True, "id": plan_id, "status": status}


def get_lesson_plan_pdf(plan_id: str, requester_municipality_id: str | None = None) -> tuple[bytes, str, str]:
    row = MaterialsPersistence.get_lesson_plan_by_id(plan_id)
    if not row:
        raise AppError("Plano de aula não encontrado", status_code=404, error_code="NOT_FOUND")

    unit_id = row.get("unidade_id")
    ctx: dict[str, str | None] = {}
    if isinstance(unit_id, str) and unit_id.strip():
        ctx = _resolve_pdf_context_from_unit(unit_id)

    content = {
        "titulo": row.get("titulo") or "Plano de Aula",
        "duracao": row.get("duracao") or "",
        "serieAno": row.get("serie_ano") or "",
        "objetivos": row.get("objetivos") or [],
        "conteudoProgramatico": row.get("conteudo_programatico") or [],
        "estrategiasEnsino": row.get("estrategias_ensino") or [],
        "bncc": MaterialsPersistence.get_lesson_plan_bncc(plan_id),
        "avaliacao": row.get("avaliacao") or "",
        "recursos": row.get("recursos") or [],
        "referencias": row.get("referencias") or [],
        "disciplineName": ctx.get("disciplineName"),
        "teacherName": ctx.get("teacherName"),
        "municipalityName": ctx.get("municipalityName"),
        "municipalityState": ctx.get("municipalityState"),
    }

    municipality_id = ctx.get("municipalityId") or requester_municipality_id

    letterhead_path = get_letterhead_local_path(municipality_id)

    pdf_bytes, renderer = lesson_plan_to_pdf_bytes(content, letterhead_path=letterhead_path, logo_path=None)
    return (pdf_bytes, f"plano_aula_{plan_id}.pdf", renderer)
