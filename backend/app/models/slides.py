from __future__ import annotations

from pydantic import BaseModel, Field


class SlidesRequest(BaseModel):
    unitId: str
    unitName: str | None = None
    slidesCount: int = 10
    language: str = "pt-BR"
    serieAno: str | None = None
    disciplina: str | None = None
    materialType: str | None = None


class SlideDeckItem(BaseModel):
    title: str
    bullets: list[str] = Field(default_factory=list)
    note: str | None = None


class SlideDeck(BaseModel):
    title: str
    slides: list[SlideDeckItem] = Field(default_factory=list)


class SlidesResponse(BaseModel):
    id: str | None = None
    status: str | None = None
    updated_at: str | None = None
    title: str | None = None
    pptx_url: str | None = None
    pdf_url: str | None = None
    edit_url: str | None = None
    presentation_id: str | None = None
    deck: SlideDeck | None = None
