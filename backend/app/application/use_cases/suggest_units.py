from __future__ import annotations

import asyncio
from typing import Dict, List, Optional

from app.application.json_utils import parse_json_object
from app.application.ports import LLMPort, MetadataFilterSpec, MetadataFiltersSpec, RAGPort
from app.domain.errors import UpstreamError
from app.domain.models import UnitSuggestion, UnitSuggestionQuery
from app.prompts.unit import UNIT_SUGGESTION_PROMPT_TEMPLATE


class SuggestUnitsUseCase:
    def __init__(self, *, llm: LLMPort, rag: RAGPort) -> None:
        self._llm = llm
        self._rag = rag

    async def execute(self, *, query: UnitSuggestionQuery) -> List[UnitSuggestion]:
        filters = MetadataFiltersSpec(
            filters=[
                MetadataFilterSpec(key="category", value="normativa"),
                MetadataFilterSpec(key="category", value="apoio"),
            ],
            condition="or",
        )

        rag_query = f"Quais são as unidades temáticas da BNCC para {query.serieAno}, disciplina {query.disciplina}?"
        context_text = await asyncio.to_thread(
            self._rag.retrieve_text,
            rag_query,
            top_k=5,
            filters=filters,
        )

        prompt = UNIT_SUGGESTION_PROMPT_TEMPLATE.format(
            serieAno=query.serieAno,
            disciplina=query.disciplina,
            context_text=context_text,
        )

        self._llm.reset_token_counter()
        response_text = await asyncio.to_thread(self._llm.complete, prompt)
        try:
            data = parse_json_object(response_text)
            suggestions_raw = data.get("sugestoes")
            if not isinstance(suggestions_raw, list) or not all(isinstance(s, dict) for s in suggestions_raw):
                raise UpstreamError("Resposta inválida do modelo ao sugerir unidades")
            return [UnitSuggestion.from_dict(s) for s in suggestions_raw]
        except UpstreamError:
            raise
        except Exception as e:
            raise UpstreamError("Falha ao interpretar resposta do modelo ao sugerir unidades") from e

    def token_counts(self) -> Optional[Dict[str, int]]:
        counts = self._llm.get_token_counts()
        if not counts:
            return None
        return {"prompt": counts.prompt, "completion": counts.completion, "total": counts.total}
