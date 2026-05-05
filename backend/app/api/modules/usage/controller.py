from __future__ import annotations

from fastapi import APIRouter, Request

from app.api.response_utils import success_response
from app.api.router_helpers import ensure_ipaags, get_requester_context
from app.domain.errors import BadRequestError
from app.api.modules.usage.schemas import SetGlobalLimitPayload, SetUserLimitPayload, SetUserMaterialLimitsPayload
from app.api.modules.usage.service import (
    DEFAULT_COSTS,
    calculate_type_limits,
    ensure_current_monthly_limits,
    get_current_monthly_limit_row,
    get_global_config,
    get_type_limits_by_monthly_id,
    get_user_usage_summary,
    log_generation_event,
    normalize_material_limits,
    set_global_limit_config,
    upsert_monthly_limits,
)

usage_router = APIRouter()


@usage_router.get("/global-limit")
async def get_global_limit_config(http_request: Request):
    requester = get_requester_context(http_request)
    ensure_ipaags(requester)
    request_id = getattr(http_request.state, "request_id", "unknown")

    return success_response(data=get_global_config(strict=False), request_id=request_id)


@usage_router.post("/global-limit")
async def set_global_limit(payload: SetGlobalLimitPayload, http_request: Request):
    requester = get_requester_context(http_request)
    ensure_ipaags(requester)
    request_id = getattr(http_request.state, "request_id", "unknown")

    return success_response(
        data=set_global_limit_config(requester_id=str(requester["id"]), global_quantity=payload.globalQuantity, type_quantities=payload.typeQuantities),
        request_id=request_id,
    )


@usage_router.get("/material-costs")
async def get_material_costs(http_request: Request):
    get_requester_context(http_request)
    request_id = getattr(http_request.state, "request_id", "unknown")
    return success_response(data=DEFAULT_COSTS, request_id=request_id)


@usage_router.get("/user/{user_id}")
async def get_user_usage(user_id: str, http_request: Request):
    requester = get_requester_context(http_request)
    request_id = getattr(http_request.state, "request_id", "unknown")

    if requester["profile"] not in ("ipaags", "gestor") and requester["id"] != user_id:
        raise BadRequestError("Sem permissão para consultar uso deste usuário")

    return success_response(data=get_user_usage_summary(user_id), request_id=request_id)


@usage_router.post("/user/{user_id}/limit")
async def set_user_limit(user_id: str, payload: SetUserLimitPayload, http_request: Request):
    requester = get_requester_context(http_request)
    ensure_ipaags(requester)
    request_id = getattr(http_request.state, "request_id", "unknown")

    if payload.limit < 0:
        raise BadRequestError("O limite não pode ser negativo.")

    type_limits = calculate_type_limits(payload.limit, DEFAULT_COSTS)
    upsert_monthly_limits(user_id, payload.limit, type_limits)

    return success_response(data={"updated": True}, request_id=request_id)


@usage_router.get("/user/{user_id}/material-limits")
async def get_user_material_limits(user_id: str, http_request: Request):
    requester = get_requester_context(http_request)
    request_id = getattr(http_request.state, "request_id", "unknown")

    if requester["profile"] not in ("ipaags", "gestor") and requester["id"] != user_id:
        raise BadRequestError("Sem permissão para consultar limites deste usuário")

    current = get_current_monthly_limit_row(user_id)
    if current:
        limits = get_type_limits_by_monthly_id(current["id"])
    else:
        ensure_current_monthly_limits(user_id)
        current = get_current_monthly_limit_row(user_id)
        limits = get_type_limits_by_monthly_id(current["id"]) if current else None

    return success_response(data=limits, request_id=request_id)


@usage_router.post("/user/{user_id}/material-limits")
async def set_user_material_limits(user_id: str, payload: SetUserMaterialLimitsPayload, http_request: Request):
    requester = get_requester_context(http_request)
    ensure_ipaags(requester)
    request_id = getattr(http_request.state, "request_id", "unknown")

    if any(int(value) < 0 for value in payload.limits.values()):
        raise BadRequestError("O limite não pode ser negativo.")

    current_total = get_current_monthly_limit_row(user_id)
    total_limit = int(current_total.get("limite_total") or 0) if current_total else 0

    normalized_limits = normalize_material_limits(payload.limits)

    upsert_monthly_limits(user_id, total_limit, normalized_limits)

    return success_response(data={"updated": True}, request_id=request_id)


@usage_router.post("/user/{user_id}/log")
async def log_generation(user_id: str, materialType: str, http_request: Request):
    requester = get_requester_context(http_request)
    request_id = getattr(http_request.state, "request_id", "unknown")

    if requester["profile"] not in ("ipaags", "gestor") and requester["id"] != user_id:
        raise BadRequestError("Sem permissão para registrar uso deste usuário")

    return success_response(data=log_generation_event(user_id, materialType), status_code=201, request_id=request_id)
