import logging
import re
from app.models.lesson_plan import LessonPlanRequest, LessonPlanResponse
from app.dependencies import get_generate_lesson_plan_use_case
from app.domain.errors import AppError, UpstreamError
from app.domain.models import LessonPlanSpec

logger = logging.getLogger("uvicorn")


def _normalize_strategy_line(text: str) -> str:
    # Remove markdown emphasis and list markers.
    text = re.sub(r"\*\*(.*?)\*\*", r"\1", text)
    text = re.sub(r"^\s*[-*•]\s*", "", text)
    text = re.sub(r"^\s*\d+[\.)]\s*", "", text)
    text = re.sub(r"\s+", " ", text).strip()

    # Pattern: "Início (10 min) - Roda de Conversa: descrição" -> "Roda de Conversa (10 min): descrição"
    match_stage_title = re.match(r"^[^()]+\(([^)]+)\)\s*-\s*([^:]+):\s*(.+)$", text)
    if match_stage_title:
        duration, title, desc = match_stage_title.groups()
        return f"{title.strip()} ({duration.strip()}): {desc.strip()}"

    # Pattern: "Roda de Conversa (10 min): descrição" -> keep normalized
    match_title = re.match(r"^([^:]+\([^)]+\))\s*:\s*(.+)$", text)
    if match_title:
        title, desc = match_title.groups()
        return f"{title.strip()}: {desc.strip()}"

    # Fallback: plain cleaned sentence.
    return text


def _clean_and_flatten_strategies(items: list[str]) -> list[str]:
    cleaned: list[str] = []

    for item in items:
        # Split multiline/bulleted blocks into individual strategy lines.
        chunks = [chunk.strip() for chunk in re.split(r"\n+", item) if chunk.strip()]
        for chunk in chunks:
            normalized = _normalize_strategy_line(chunk)
            if normalized:
                cleaned.append(normalized)

    # Remove accidental duplicates while preserving order.
    unique: list[str] = []
    seen: set[str] = set()
    for line in cleaned:
        key = line.lower()
        if key in seen:
            continue
        seen.add(key)
        unique.append(line)
    return unique

class LessonPlanService:
    @staticmethod
    async def generate_plan(request: LessonPlanRequest) -> LessonPlanResponse:
        try:
            use_case = get_generate_lesson_plan_use_case()
            # Map frontend fields to backend spec
            disciplina = request.disciplina or "Disciplina Genérica"
            descricao = request.descricao or request.unitName or "Unidade"
            lesson_plan = await use_case.execute(
                spec=LessonPlanSpec(
                    disciplina=disciplina,
                    serieAno=request.serieAno,
                    unidade=request.unitName,
                    descricao=descricao,
                )
            )

            counts = use_case.token_counts()
            if counts:
                logger.info(
                    f"Token counts for lesson-plan: "
                    f"prompt={counts['prompt']}, "
                    f"completion={counts['completion']}, "
                    f"total={counts['total']}"
                )

            lesson_plan_dict = lesson_plan.to_dict()
            raw_strategies = lesson_plan_dict.get("estrategiasEnsino")
            if isinstance(raw_strategies, list):
                lesson_plan_dict["estrategiasEnsino"] = _clean_and_flatten_strategies(
                    [str(item) for item in raw_strategies if isinstance(item, str)]
                )

            return LessonPlanResponse(conteudo=lesson_plan_dict)

        except AppError:
            raise
        except Exception as e:
            logger.error(f"Error generating lesson plan: {str(e)}")
            raise UpstreamError("Falha inesperada ao gerar plano de aula.") from e
