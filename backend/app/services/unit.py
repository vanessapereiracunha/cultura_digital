import logging
from app.models.unit import UnitSuggestionRequest, UnitSuggestionResponse
from app.dependencies import get_suggest_units_use_case
from app.domain.errors import AppError, UpstreamError
from app.domain.models import UnitSuggestionQuery

logger = logging.getLogger("uvicorn")

class UnitService:
    @staticmethod
    async def suggest_units(request: UnitSuggestionRequest) -> UnitSuggestionResponse:
        try:
            use_case = get_suggest_units_use_case()
            # Map frontend fields to backend spec
            disciplina = request.disciplina or request.subjectName
            suggestions = await use_case.execute(
                query=UnitSuggestionQuery(
                    disciplina=disciplina,
                    serieAno=request.serieAno,
                )
            )

            counts = use_case.token_counts()
            if counts:
                logger.info(
                    f"Token counts for unit-suggest: "
                    f"prompt={counts['prompt']}, "
                    f"completion={counts['completion']}, "
                    f"total={counts['total']}"
                )

            return UnitSuggestionResponse(sugestoes=[s.to_dict() for s in suggestions])

        except AppError:
            raise
        except Exception as e:
            logger.error(f"Error suggesting units: {str(e)}")
            raise UpstreamError("Falha inesperada ao sugerir unidades.") from e
