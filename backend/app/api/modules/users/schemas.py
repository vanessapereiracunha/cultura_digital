from __future__ import annotations

from pydantic import BaseModel, Field


class CreateUserPayload(BaseModel):
    name: str
    email: str
    phone: str | None = None
    address: str | None = None
    profile: str
    municipalityId: str
    schoolId: str | None = None
    schoolName: str | None = None
    authorizedDisciplines: list[str] = Field(default_factory=list)
    provisionalPassword: str | None = None


class UpdateUserPayload(BaseModel):
    name: str | None = None
    email: str | None = None
    phone: str | None = None
    address: str | None = None
    municipalityId: str | None = None
    schoolId: str | None = None
    schoolName: str | None = None
    authorizedDisciplines: list[str] | None = None


class UpdateUserStatusPayload(BaseModel):
    active: bool
