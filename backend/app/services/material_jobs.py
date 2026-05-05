from __future__ import annotations

import logging
import re
from pathlib import Path
from typing import Any, Dict
from uuid import uuid4

from pydantic import ValidationError

from app.api.modules.audit.service import try_create_audit_record
from app.db.job_persistence import JobPersistence
from app.db.materials_persistence import MaterialsPersistence
from app.db.supabase import supabase
from app.domain.errors import BadRequestError, NotFoundError
from app.models.activity import ActivityRequest
from app.models.job import MaterialJobResponse
from app.models.lesson_plan import LessonPlanRequest
from app.models.slides import SlidesRequest
from app.models.unit import UnitSuggestionRequest
from app.services.activity import ActivityService
from app.services.lesson_plan import LessonPlanService
from app.services.slides import SlidesService
from app.services.unit import UnitService

logger = logging.getLogger("uvicorn")


class MaterialJobService:
    @staticmethod
    def enqueue(professor_id: str, material_type: str, payload: Dict[str, Any]) -> MaterialJobResponse:
        normalized = MaterialJobService._normalize_material_type(material_type)
        MaterialJobService._validate_payload(normalized, payload)
        return JobPersistence.create_job(
            professor_id=professor_id,
            material_type=normalized,
            payload=payload,
        )

    @staticmethod
    def get(job_id: str, professor_id: str) -> MaterialJobResponse:
        job = JobPersistence.get_job(job_id, professor_id)
        if not job:
            raise NotFoundError("Job não encontrado")
        return job

    @staticmethod
    async def process_next() -> MaterialJobResponse | None:
        job = JobPersistence.claim_next_job()
        if not job:
            return None

        try:
            result = await MaterialJobService._execute(job.materialType, job.payload)
            updated = JobPersistence.mark_succeeded(job.id, result=result)
            MaterialJobService._create_generation_audit(job=updated, succeeded=True)
            return updated
        except Exception as exc:
            logger.exception("Erro processando job %s", job.id)
            updated = JobPersistence.mark_failed(
                job.id,
                error={
                    "message": str(exc),
                    "type": exc.__class__.__name__,
                },
            )
            MaterialJobService._create_generation_audit(job=updated, succeeded=False)
            return updated

    @staticmethod
    async def _execute(material_type: str, payload: Dict[str, Any]) -> Dict[str, Any]:
        if material_type == "activity":
            request = ActivityRequest(**payload)
            response = await ActivityService.generate(request)
            activity_id = await MaterialsPersistence.save_activity(
                unit_id=request.unitId,
                activity=response.content,
            )
            response.id = activity_id
            return response.model_dump()

        if material_type == "lesson_plan":
            request = LessonPlanRequest(**payload)
            response = await LessonPlanService.generate_plan(request)
            lesson_plan_id = await MaterialsPersistence.save_lesson_plan(
                unit_id=request.unitId,
                lesson_plan=response.conteudo,
            )
            response.id = lesson_plan_id
            return response.model_dump()

        if material_type == "unit":
            request = UnitSuggestionRequest(**payload)
            response = await UnitService.suggest_units(request)
            return response.model_dump()

        if material_type == "slides":
            request = SlidesRequest(**payload)

            unit_response = (
                supabase.table("unidades")
                .select("id, disciplina_id, tema, descricao")
                .eq("id", request.unitId)
                .limit(1)
                .execute()
            )
            if not unit_response.data:
                raise NotFoundError("Unidade não encontrada")
            unit = unit_response.data[0]

            subject_response = (
                supabase.table("disciplinas")
                .select("id, nome, serie, professor_id")
                .eq("id", unit.get("disciplina_id"))
                .limit(1)
                .execute()
            )
            if not subject_response.data:
                raise NotFoundError("Disciplina não encontrada")
            subject = subject_response.data[0]

            disciplina = str(subject.get("nome") or "").strip() or (request.disciplina or "Disciplina")
            serie_ano = str(subject.get("serie") or "").strip() or (request.serieAno or "")
            unidade_nome = str(unit.get("tema") or "").strip() or (request.unitName or "Unidade")
            unidade_descricao = str(unit.get("descricao") or "").strip()

            assuntos_raw = unit.get("assuntos") or unit.get("conteudos") or unit.get("conteudo_programatico") or unit.get("conteudo")
            assuntos_plano: list[str] | None
            if isinstance(assuntos_raw, list):
                assuntos_plano = [str(x) for x in assuntos_raw if isinstance(x, (str, int, float)) and str(x).strip()]
            elif isinstance(assuntos_raw, str):
                parts = [p.strip() for p in re.split(r"[\\n\\r;,]+", assuntos_raw) if p.strip()]
                assuntos_plano = parts or None
            else:
                assuntos_plano = None

            deck = await SlidesService.generate_deck(
                request,
                disciplina=disciplina,
                serieAno=serie_ano or (request.serieAno or "Ano/Série"),
                unidade_nome=unidade_nome,
                unidade_descricao=unidade_descricao,
                assuntos_plano=[str(x) for x in assuntos_plano] if assuntos_plano else None,
            )

            output_dir = Path("output") / "slides"
            output_dir.mkdir(parents=True, exist_ok=True)
            filename = f"{uuid4().hex}.json"
            file_path = output_dir / filename
            file_path.write_text(deck.model_dump_json(indent=2), encoding="utf-8")
            edit_url = f"/api/files/output/slides/{filename}"

            pdf_filename = filename.replace(".json", ".pdf")
            pdf_path = output_dir / pdf_filename
            pdf_url = f"/api/files/output/slides/{pdf_filename}"
            try:
                from app.infrastructure.reveal_pdf_exporter import render_reveal_deck_to_pdf_async
                from app.infrastructure.reveal_html_exporter import build_reveal_html_deck

                html = build_reveal_html_deck(
                    deck=deck.model_dump(),
                    disciplina=disciplina,
                    serie_ano=serie_ano or (request.serieAno or "Ano/Série"),
                    unidade_nome=unidade_nome,
                    theme="white",
                )
                await render_reveal_deck_to_pdf_async(
                    reveal_html=html,
                    pdf_path=pdf_path,
                    width=1920,
                    height=1080,
                    device_scale_factor=1.0,
                )
            except Exception as exc:
                logger.exception("Falha ao gerar PDF (layout) para slides: %s", str(exc))
                raise

            pptx_url: str | None = None
            try:
                from app.infrastructure.slides_builder import PythonPptxSlidesBuilder

                pptx_filename = filename.replace(".json", ".pptx")
                pptx_path = output_dir / pptx_filename

                template_path = None
                candidate = Path("assets") / "slides_template.potx"
                if candidate.exists():
                    template_path = str(candidate)

                if template_path:
                    builder = PythonPptxSlidesBuilder()
                    pptx_bytes = builder.build(deck.model_dump(), template_path=template_path)
                else:
                    from app.infrastructure.material_pptx_exporter import reveal_html_to_pptx_bytes_async
                    from app.infrastructure.reveal_html_exporter import build_reveal_html_deck

                    html = build_reveal_html_deck(
                        deck=deck.model_dump(),
                        disciplina=disciplina,
                        serie_ano=serie_ano or (request.serieAno or "Ano/Série"),
                        unidade_nome=unidade_nome,
                        theme="white",
                    )
                    pptx_bytes = await reveal_html_to_pptx_bytes_async(
                        reveal_html=html,
                        width=1920,
                        height=1080,
                        device_scale_factor=1.0,
                    )

                pptx_path.write_bytes(pptx_bytes)
                if pptx_path.exists() and pptx_path.stat().st_size > 0:
                    pptx_url = f"/api/files/output/slides/{pptx_filename}"
            except Exception as exc:
                logger.exception("Falha ao gerar PPTX para slides: %s", str(exc))
                pptx_url = None

            slide_id = await MaterialsPersistence.save_slide(
                unit_id=request.unitId,
                slide_data={
                    "titulo": deck.title,
                    "url_edicao": edit_url,
                    "url_pdf": pdf_url,
                    "url_pptx": pptx_url,
                    "status": "andamento",
                },
            )

            row = MaterialsPersistence.get_slide_by_id(slide_id) or {}
            has_pptx = bool(row.get("url_pptx"))
            return {
                "id": slide_id,
                "status": row.get("status") or "andamento",
                "updated_at": row.get("updated_at"),
                "title": row.get("titulo") or deck.title,
                "pptx_url": f"/api/v1/materials/slides/{slide_id}/download/pptx" if has_pptx else None,
                "pdf_url": f"/api/v1/materials/slides/{slide_id}/download/pdf",
                "edit_url": row.get("url_edicao") or edit_url,
                "presentation_id": row.get("id_apresentacao"),
            }

        raise BadRequestError(f"materialType inválido: {material_type}")

    @staticmethod
    def _normalize_material_type(material_type: str) -> str:
        normalized = (material_type or "").strip().lower()
        aliases = {
            "lesson-plan": "lesson_plan",
            "lessonplan": "lesson_plan",
            "units": "unit",
            "slide": "slides",
        }
        return aliases.get(normalized, normalized)

    @staticmethod
    def _validate_payload(material_type: str, payload: Dict[str, Any]) -> None:
        if not isinstance(payload, dict):
            raise BadRequestError("payload deve ser um objeto JSON")

        try:
            if material_type == "activity":
                ActivityRequest(**payload)
                return
            if material_type == "lesson_plan":
                LessonPlanRequest(**payload)
                return
            if material_type == "unit":
                UnitSuggestionRequest(**payload)
                return
            if material_type == "slides":
                SlidesRequest(**payload)
                return
        except ValidationError as exc:
            raise BadRequestError("Payload inválido", details={"errors": exc.errors()}) from exc

        raise BadRequestError(
            "materialType inválido. Use: activity, lesson_plan, slides ou unit"
        )

    @staticmethod
    def _resolve_audit_info(material_type: str, succeeded: bool) -> tuple[str, str] | None:
        if material_type == "activity":
            return ("GENERATE_ACTIVITY", "ATIVIDADE_AVALIATIVA") if succeeded else ("GENERATE_ACTIVITY_FAILED", "ATIVIDADE_AVALIATIVA")
        if material_type == "lesson_plan":
            return ("GENERATE_LESSON_PLAN", "PLANO_AULA") if succeeded else ("GENERATE_LESSON_PLAN_FAILED", "PLANO_AULA")
        if material_type == "slides":
            return ("GENERATE_SLIDES", "SLIDE") if succeeded else ("GENERATE_SLIDES_FAILED", "SLIDE")
        if material_type == "unit":
            return ("GENERATE_UNITS", "UNIDADE") if succeeded else ("GENERATE_UNITS_FAILED", "UNIDADE")
        return None

    @staticmethod
    def _create_generation_audit(job: MaterialJobResponse, succeeded: bool) -> None:
        info = MaterialJobService._resolve_audit_info(job.materialType, succeeded)
        if not info:
            return

        action, entity = info
        entity_id = job.payload.get("unitId") if isinstance(job.payload, dict) else None
        details: dict[str, Any] = {
            "jobId": job.id,
            "status": "SUCCEEDED" if succeeded else "FAILED",
        }

        if not succeeded and isinstance(job.error, dict):
            error_message = job.error.get("message")
            if isinstance(error_message, str):
                details["error"] = error_message

        try_create_audit_record(
            user_id=job.professorId,
            profile="professor",
            action=action,
            entity=entity,
            entity_id=entity_id if isinstance(entity_id, str) else None,
            details=details,
        )
