from __future__ import annotations

from pydantic import BaseModel


class CreateAuditPayload(BaseModel):
    userId: str
    profile: str
    action: str
    entity: str
    entityId: str | None = None
    details: dict | None = None
