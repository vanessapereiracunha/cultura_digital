from __future__ import annotations

from typing import Optional

from llama_index.core.vector_stores import MetadataFilter, MetadataFilters

from app.application.ports import MetadataFiltersSpec, RAGPort
from app.engine.index import get_index


class LlamaIndexRAGAdapter(RAGPort):
    def retrieve_text(
        self,
        query: str,
        *,
        top_k: int,
        filters: Optional[MetadataFiltersSpec] = None,
        max_chars: Optional[int] = None,
    ) -> str:
        index = get_index()
        if index is None:
            return ""

        li_filters = None
        if filters and filters.filters:
            li_filters = MetadataFilters(
                filters=[MetadataFilter(key=f.key, value=f.value) for f in filters.filters],
                condition=filters.condition,
            )

        retriever = index.as_retriever(similarity_top_k=top_k, filters=li_filters) if li_filters else index.as_retriever(similarity_top_k=top_k)

        nodes = retriever.retrieve(query)
        text = "\n\n".join([n.get_content() for n in nodes]).strip()
        if max_chars is not None and len(text) > max_chars:
            return text[:max_chars]
        return text

