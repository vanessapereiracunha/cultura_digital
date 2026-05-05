from __future__ import annotations

from pydantic import BaseModel, Field


class UpdateActivityPayload(BaseModel):
    title: str
    objective: str = ""
    content: str = ""
    bnccSkills: list[str] = Field(default_factory=list)
    questions: list[dict] = Field(default_factory=list)
    status: str = "andamento"
    expectedUpdatedAt: str | None = None


class UpdateStatusPayload(BaseModel):
    status: str
