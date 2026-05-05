from __future__ import annotations

from pydantic import BaseModel


class SetGlobalLimitPayload(BaseModel):
    globalQuantity: int
    typeQuantities: dict[str, int] | None = None


class SetUserLimitPayload(BaseModel):
    limit: int


class SetUserMaterialLimitsPayload(BaseModel):
    limits: dict[str, int]