from __future__ import annotations

import asyncio
from typing import Dict, Optional

from app.application.json_utils import parse_json_object
from app.application.ports import LLMPort, MetadataFilterSpec, MetadataFiltersSpec, RAGPort
from app.domain.errors import UpstreamError
from app.domain.models import Activity, ActivitySpec
from app.prompts.activity import ACTIVITY_PROMPT_TEMPLATE


class GenerateActivityUseCase:
    def __init__(self, *, llm: LLMPort, rag: RAGPort) -> None:
        self._llm = llm
        self._rag = rag

    async def execute(
        self,
        *,
        spec: ActivitySpec,
    ) -> Activity:
        filters = MetadataFiltersSpec(
            filters=[
                MetadataFilterSpec(key="category", value="normativa"),
                MetadataFilterSpec(key="category", value="apoio"),
            ],
            condition="or",
        )

        context_text = await asyncio.to_thread(
            self._rag.retrieve_text,
            (
                "Habilidades e competências da BNCC para "
                f"{spec.nivel}, disciplina {spec.disciplina}, sobre o tema {spec.assunto}."
            ),
            top_k=5,
            filters=filters,
        )

        ideb_examples_text = await asyncio.to_thread(
            self._rag.retrieve_text,
            f"Exemplos de questões de {spec.disciplina} no estilo IDEB/SAEB para {spec.nivel}.",
            top_k=4,
            filters=MetadataFiltersSpec(
                filters=[MetadataFilterSpec(key="category", value="ideb")],
                condition="or",
            ),
            max_chars=6000,
        )

        prompt = ACTIVITY_PROMPT_TEMPLATE.format(
            disciplina=spec.disciplina,
            assunto=spec.assunto,
            nivel=spec.nivel,
            context_text=context_text,
            ideb_examples_text=ideb_examples_text,
        )

        self._llm.reset_token_counter()
        response_text = await asyncio.to_thread(self._llm.complete, prompt)
        try:
            data = parse_json_object(response_text)
            activity = Activity.from_dict(data)
            if not activity.content.strip():
                fallback_content = (
                    f"Nesta atividade de {spec.disciplina}, os estudantes irão revisar e aplicar "
                    f"conceitos essenciais sobre {spec.assunto}. Leia atentamente cada questão, "
                    f"identifique as informações importantes e escolha a alternativa que melhor responde "
                    f"ao enunciado, justificando seu raciocínio sempre que possível."
                )
                return Activity(
                    title=activity.title,
                    objective=activity.objective,
                    bncc_skills=activity.bncc_skills,
                    content=fallback_content,
                    questions=activity.questions,
                )
            return activity
        except Exception as e:
            raise UpstreamError("Falha ao interpretar resposta do modelo ao gerar atividade") from e

    def token_counts(self) -> Optional[Dict[str, int]]:
        counts = self._llm.get_token_counts()
        if not counts:
            return None
        return {"prompt": counts.prompt, "completion": counts.completion, "total": counts.total}
