from __future__ import annotations

import logging

from app.dependencies import get_generate_slides_use_case
from app.domain.errors import UpstreamError
from app.models.slides import SlideDeck, SlidesRequest

logger = logging.getLogger("uvicorn")


class SlidesService:
    @staticmethod
    async def generate_deck(
        request: SlidesRequest,
        *,
        disciplina: str,
        serieAno: str,
        unidade_nome: str,
        unidade_descricao: str,
        assuntos_plano: list[str] | None,
    ) -> SlideDeck:
        try:
            use_case = get_generate_slides_use_case()
            raw = await use_case.execute(
                disciplina=disciplina,
                serieAno=serieAno,
                unidade_nome=unidade_nome,
                unidade_descricao=unidade_descricao,
                assuntos_plano=assuntos_plano,
                slides_count=request.slidesCount,
                language=request.language,
            )

            counts = use_case.token_counts()
            if counts:
                logger.info(
                    "Token counts for slides-generate: prompt=%s, completion=%s, total=%s",
                    counts["prompt"],
                    counts["completion"],
                    counts["total"],
                )

            deck_title = str(raw.get("title") or unidade_nome or "Slides").strip() or "Slides"
            slides_raw = raw.get("slides") if isinstance(raw.get("slides"), list) else []
            slides: list[dict] = [s for s in slides_raw if isinstance(s, dict)]
            deck = SlideDeck.model_validate({"title": deck_title, "slides": slides})
            return deck
        except UpstreamError:
            raise
        except Exception as exc:
            logger.error("Error generating slides: %s", str(exc))
            raise UpstreamError("Falha inesperada ao gerar slides") from exc
