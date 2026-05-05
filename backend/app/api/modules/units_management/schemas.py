from __future__ import annotations

from pydantic import BaseModel


class CreateUnitPayload(BaseModel):
    disciplina_id: str
    tema: str
    descricao: str | None = None
    gerado_ia: bool | None = False
    bncc: list[str] | None = None


class UpdateUnitPayload(BaseModel):
    tema: str | None = None
    descricao: str | None = None
    bncc: list[str] | None = None