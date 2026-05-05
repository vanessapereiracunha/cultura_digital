from __future__ import annotations

import asyncio
from typing import Dict, Optional

from app.application.json_utils import parse_json_object
from app.application.ports import LLMPort, MetadataFilterSpec, MetadataFiltersSpec, RAGPort
from app.domain.errors import UpstreamError
from app.prompts.slides import SLIDES_PROMPT_TEMPLATE


class GenerateSlidesUseCase:
    def __init__(self, *, llm: LLMPort, rag: RAGPort) -> None:
        self._llm = llm
        self._rag = rag

    async def execute(
        self,
        *,
        disciplina: str,
        serieAno: str,
        unidade_nome: str,
        unidade_descricao: str,
        assuntos_plano: list[str] | None,
        slides_count: int,
        language: str,
    ) -> dict:
        content_filters = MetadataFiltersSpec(
            filters=[
                MetadataFilterSpec(key="category", value="apoio"),
                MetadataFilterSpec(key="category", value="normativa"),
            ],
            condition="or",
        )

        methodology_filters = MetadataFiltersSpec(
            filters=[
                MetadataFilterSpec(key="category", value="pedagogica"),
            ],
            condition="or",
        )

        assuntos_text = "\n".join(
            f"- {item}"
            for item in (assuntos_plano or [])
            if isinstance(item, str) and item.strip()
        )
        assuntos_text = assuntos_text or "- (não informado)"

        query = (
            f"Explicação didática e exemplos sobre {unidade_nome} ({disciplina}), "
            f"para {serieAno}. Assuntos: {', '.join((assuntos_plano or [])[:12])}."
        )

        methodology_query = (
            f"Estrutura de aula usando metodologias EEE e ABP para {disciplina} "
            f"no {serieAno}, com foco em explicação do conteúdo e participação."
        )

        context_text, methodology_text = await asyncio.gather(
            asyncio.to_thread(
                self._rag.retrieve_text,
                query,
                top_k=4,
                filters=content_filters,
                max_chars=2000,
            ),
            asyncio.to_thread(
                self._rag.retrieve_text,
                methodology_query,
                top_k=2,
                filters=methodology_filters,
                max_chars=900,
            ),
        )

        prompt = SLIDES_PROMPT_TEMPLATE.format(
            disciplina=disciplina,
            serieAno=serieAno,
            unidade_nome=unidade_nome,
            unidade_descricao=unidade_descricao,
            assuntos_plano=assuntos_text,
            context_text=context_text,
            methodology_text=methodology_text,
            slides_count=slides_count,
            language=language,
        )

        self._llm.reset_token_counter()
        response_text = await asyncio.to_thread(self._llm.complete, prompt)
        try:
            data = parse_json_object(response_text)
            if not isinstance(data, dict) or "slides" not in data:
                raise ValueError("JSON sem campo slides")
            return data
        except Exception as exc:
            raise UpstreamError("Falha ao interpretar resposta do modelo ao gerar slides") from exc

    def token_counts(self) -> Optional[Dict[str, int]]:
        counts = self._llm.get_token_counts()
        if not counts:
            return None
        return {"prompt": counts.prompt, "completion": counts.completion, "total": counts.total}
