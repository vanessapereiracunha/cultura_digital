import logging
from app.models.activity import ActivityRequest, ActivityResponse
from app.dependencies import get_generate_activity_use_case
from app.domain.errors import UpstreamError
from app.domain.models import ActivitySpec

logger = logging.getLogger("uvicorn")

class ActivityService:
    @staticmethod
    async def generate(request: ActivityRequest) -> ActivityResponse:
        try:
            use_case = get_generate_activity_use_case()
            # Map frontend fields to backend spec
            disciplina = request.disciplina or "Disciplina Genérica"
            assunto = request.assunto or request.unitName
            nivel = request.nivel or "intermediário"
            activity = await use_case.execute(
                spec=ActivitySpec(
                    disciplina=disciplina,
                    assunto=assunto,
                    nivel=nivel,
                )
            )

            counts = use_case.token_counts()
            if counts:
                logger.info(
                    f"Token counts for activity-generate: "
                    f"prompt={counts['prompt']}, "
                    f"completion={counts['completion']}, "
                    f"total={counts['total']}"
                )

            return ActivityResponse(content=activity.to_dict())

        except UpstreamError:
            raise
        except Exception as e:
            logger.error(f"Error generating activity: {str(e)}")
            raise UpstreamError("Falha inesperada ao gerar atividade.") from e
