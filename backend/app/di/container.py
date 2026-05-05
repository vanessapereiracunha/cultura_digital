from __future__ import annotations

from functools import lru_cache

from app.application.use_cases.generate_activity import GenerateActivityUseCase
from app.application.use_cases.generate_lesson_plan import GenerateLessonPlanUseCase
from app.application.use_cases.generate_slides import GenerateSlidesUseCase
from app.application.use_cases.suggest_units import SuggestUnitsUseCase
from app.infrastructure.llamaindex_llm import LlamaIndexLLMAdapter
from app.infrastructure.llamaindex_rag import LlamaIndexRAGAdapter


@lru_cache(maxsize=1)
def get_llm():
    return LlamaIndexLLMAdapter()


@lru_cache(maxsize=1)
def get_rag():
    return LlamaIndexRAGAdapter()


@lru_cache(maxsize=1)
def get_generate_activity_use_case() -> GenerateActivityUseCase:
    return GenerateActivityUseCase(llm=get_llm(), rag=get_rag())


@lru_cache(maxsize=1)
def get_generate_lesson_plan_use_case() -> GenerateLessonPlanUseCase:
    return GenerateLessonPlanUseCase(llm=get_llm(), rag=get_rag())


@lru_cache(maxsize=1)
def get_generate_slides_use_case() -> GenerateSlidesUseCase:
    return GenerateSlidesUseCase(llm=get_llm(), rag=get_rag())


@lru_cache(maxsize=1)
def get_suggest_units_use_case() -> SuggestUnitsUseCase:
    return SuggestUnitsUseCase(llm=get_llm(), rag=get_rag())

