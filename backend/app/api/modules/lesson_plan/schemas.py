from __future__ import annotations

from pydantic import BaseModel, Field


class UpdateLessonPlanPayload(BaseModel):
    titulo: str
    duracao: str = ""
    serieAno: str = ""
    objetivos: list[str] = Field(default_factory=list)
    conteudoProgramatico: list[str] = Field(default_factory=list)
    estrategiasEnsino: list[str] = Field(default_factory=list)
    bncc: list[str] = Field(default_factory=list)
    avaliacao: str = ""
    recursos: list[str] = Field(default_factory=list)
    referencias: list[str] = Field(default_factory=list)
    status: str = "andamento"
    expectedUpdatedAt: str | None = None


class UpdateStatusPayload(BaseModel):
    status: str
