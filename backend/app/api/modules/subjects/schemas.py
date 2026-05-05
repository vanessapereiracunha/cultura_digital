from __future__ import annotations

from pydantic import BaseModel


class CreateSubjectPayload(BaseModel):
    professorId: str
    nome: str
    area_ensino: str
    serie: str
    descricao: str | None = None


class UpdateSubjectPayload(BaseModel):
    nome: str | None = None
    area_ensino: str | None = None
    serie: str | None = None
    descricao: str | None = None
