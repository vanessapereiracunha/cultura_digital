from __future__ import annotations

from dataclasses import dataclass
from typing import Any, Dict, List, Optional, Protocol


@dataclass(frozen=True)
class MetadataFilterSpec:
    key: str
    value: str


@dataclass(frozen=True)
class MetadataFiltersSpec:
    filters: List[MetadataFilterSpec]
    condition: str = "or"


@dataclass(frozen=True)
class TokenCounts:
    prompt: int
    completion: int
    total: int


class LLMPort(Protocol):
    def reset_token_counter(self) -> None: ...

    def complete(self, prompt: str) -> str: ...

    def get_token_counts(self) -> Optional[TokenCounts]: ...


class RAGPort(Protocol):
    def retrieve_text(
        self,
        query: str,
        *,
        top_k: int,
        filters: Optional[MetadataFiltersSpec] = None,
        max_chars: Optional[int] = None,
    ) -> str: ...


class SlidesExporterPort(Protocol):
    async def export(
        self,
        *,
        content: str,
        slides_count: int,
        language: str,
        mood: str,
        template: str,
        author: str,
    ) -> Dict[str, Any]: ...

