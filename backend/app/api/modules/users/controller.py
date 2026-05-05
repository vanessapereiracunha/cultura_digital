from __future__ import annotations

from fastapi import APIRouter, Query, Request

from app.api.response_utils import success_response
from app.domain.errors import ForbiddenError, NotFoundError
from app.api.modules.users.schemas import CreateUserPayload, UpdateUserPayload, UpdateUserStatusPayload
from app.api.modules.users.service import (
    clear_provisional_password_data,
    create_user_data,
    ensure_ipaags,
    ensure_user_visibility,
    get_user_by_email_data,
    get_request_auth_token,
    get_requester_context,
    get_user_by_id,
    list_users_data,
    update_user_data,
    update_user_status_data,
)

users_router = APIRouter()


@users_router.get("")
async def list_users(
    http_request: Request,
    page: int = Query(default=1, ge=1),
    pageSize: int = Query(default=10, ge=1, le=100),
    municipalityId: str | None = Query(default=None),
    profile: str | None = Query(default=None),
    search: str | None = Query(default=None),
    active: bool | None = Query(default=None),
):
    requester = get_requester_context(http_request)
    request_id = getattr(http_request.state, "request_id", "unknown")
    data = list_users_data(
        requester=requester,
        page=page,
        page_size=pageSize,
        municipality_id=municipalityId,
        profile=profile,
        search=search,
        active=active,
    )

    return success_response(
        data=data,
        status_code=200,
        request_id=request_id,
    )


@users_router.post("")
async def create_user(payload: CreateUserPayload, http_request: Request):
    requester = get_requester_context(http_request)
    ensure_ipaags(requester)

    request_id = getattr(http_request.state, "request_id", "unknown")
    auth_token = get_request_auth_token(http_request)

    return success_response(
        data=create_user_data(payload, auth_token),
        status_code=201,
        request_id=request_id,
    )


@users_router.get("/me")
async def get_me(http_request: Request):
    requester = get_requester_context(http_request)
    request_id = getattr(http_request.state, "request_id", "unknown")

    user = get_user_by_id(requester["id"])
    if not user:
        raise NotFoundError("Usuário não encontrado")

    return success_response(data=user, status_code=200, request_id=request_id)


@users_router.patch("/{user_id}/clear-provisional-password")
async def clear_provisional_password(user_id: str, http_request: Request):
    requester = get_requester_context(http_request)
    request_id = getattr(http_request.state, "request_id", "unknown")

    if requester["profile"] != "ipaags" and requester["id"] != user_id:
        raise ForbiddenError("Sem permissão para atualizar este usuário")
    return success_response(data=clear_provisional_password_data(user_id), status_code=200, request_id=request_id)


@users_router.get("/{user_id}")
async def get_user(user_id: str, http_request: Request):
    requester = get_requester_context(http_request)
    request_id = getattr(http_request.state, "request_id", "unknown")
    user = ensure_user_visibility(requester, user_id)

    return success_response(data=user, status_code=200, request_id=request_id)


@users_router.patch("/{user_id}")
async def update_user(user_id: str, payload: UpdateUserPayload, http_request: Request):
    requester = get_requester_context(http_request)
    ensure_ipaags(requester)

    request_id = getattr(http_request.state, "request_id", "unknown")
    return success_response(data=update_user_data(user_id, payload), status_code=200, request_id=request_id)


@users_router.patch("/{user_id}/status")
async def update_user_status(user_id: str, payload: UpdateUserStatusPayload, http_request: Request):
    requester = get_requester_context(http_request)
    ensure_ipaags(requester)
    request_id = getattr(http_request.state, "request_id", "unknown")
    return success_response(data=update_user_status_data(user_id, payload.active), status_code=200, request_id=request_id)


@users_router.get("/lookup/by-email")
async def get_user_by_email(http_request: Request, email: str = Query(...)):
    requester = get_requester_context(http_request)
    ensure_ipaags(requester)
    request_id = getattr(http_request.state, "request_id", "unknown")
    user = get_user_by_email_data(email)
    return success_response(data=user, status_code=200, request_id=request_id)
