from __future__ import annotations

import asyncio
from typing import Dict, Optional

from app.application.json_utils import parse_json_object
from app.application.ports import LLMPort, MetadataFilterSpec, MetadataFiltersSpec, RAGPort
from app.domain.errors import UpstreamError
from app.domain.models import LessonPlan, LessonPlanSpec
from app.prompts.lesson_plan import LESSON_PLAN_PROMPT_TEMPLATE


class GenerateLessonPlanUseCase:
    def __init__(self, *, llm: LLMPort, rag: RAGPort) -> None:
        self._llm = llm
        self._rag = rag

    async def execute(
        self,
        *,
        spec: LessonPlanSpec,
    ) -> LessonPlan:
        filters = MetadataFiltersSpec(
            filters=[
                MetadataFilterSpec(key="category", value="normativa"),
                MetadataFilterSpec(key="category", value="apoio"),
                MetadataFilterSpec(key="category", value="legal"),
                MetadataFilterSpec(key="category", value="pedagogica"),
            ],
            condition="or",
        )

        query = (
            f"Habilidades e competências BNCC para {spec.serieAno}, "
            f"disciplina {spec.disciplina}, unidade {spec.unidade}. "
            "Incluir diretrizes de Cultura Digital/Computação (CNE/CEB, Resolução 01/2022) "
            "e Política Nacional de Educação Digital."
        )

        context_text = await asyncio.to_thread(
            self._rag.retrieve_text,
            query,
            top_k=5,
            filters=filters,
        )

        prompt = LESSON_PLAN_PROMPT_TEMPLATE.format(
            disciplina=spec.disciplina,
            serieAno=spec.serieAno,
            unidade=spec.unidade,
            descricao=spec.descricao,
            context_text=context_text,
        )

        self._llm.reset_token_counter()
        response_text = await asyncio.to_thread(self._llm.complete, prompt)
        try:
            data = parse_json_object(response_text)
            return LessonPlan.from_dict(data)
        except Exception as e:
            raise UpstreamError("Falha ao interpretar resposta do modelo ao gerar plano de aula") from e

    def token_counts(self) -> Optional[Dict[str, int]]:
        counts = self._llm.get_token_counts()
        if not counts:
            return None
        return {"prompt": counts.prompt, "completion": counts.completion, "total": counts.total}
