from __future__ import annotations

from pydantic import BaseModel


class UpdateSlidePayload(BaseModel):
    title: str
    pptxUrl: str = ""
    pdfUrl: str = ""
    editUrl: str = ""
    presentationId: str = ""
    status: str = "andamento"
    expectedUpdatedAt: str | None = None


class UpdateStatusPayload(BaseModel):
    status: str


class RenderHtmlPayload(BaseModel):
    html: str
    editable: bool | None = None
    deck: dict | None = None
