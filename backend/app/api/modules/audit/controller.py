from __future__ import annotations

from fastapi import APIRouter, Query, Request

from app.api.response_utils import success_response
from app.api.router_helpers import ensure_ipaags, get_requester_context
from app.api.modules.audit.schemas import CreateAuditPayload
from app.api.modules.audit.service import create_audit_record, list_audit_records

audit_router = APIRouter()


@audit_router.post("")
async def create_audit(payload: CreateAuditPayload, http_request: Request):
    requester = get_requester_context(http_request)
    ensure_ipaags(requester)
    request_id = getattr(http_request.state, "request_id", "unknown")

    create_audit_record(payload.userId, payload.profile, payload.action, payload.entity, payload.entityId, payload.details)

    return success_response(data={"created": True}, status_code=201, request_id=request_id)


@audit_router.get("")
async def list_audit(
    http_request: Request,
    page: int = Query(default=1, ge=1),
    pageSize: int = Query(default=25, ge=1, le=100),
    userId: str | None = Query(default=None),
    profile: str | None = Query(default=None),
    action: str | None = Query(default=None),
    entity: str | None = Query(default=None),
    startDate: str | None = Query(default=None),
    endDate: str | None = Query(default=None),
):
    requester = get_requester_context(http_request)
    ensure_ipaags(requester)
    request_id = getattr(http_request.state, "request_id", "unknown")

    data = list_audit_records(
        page=page,
        page_size=pageSize,
        user_id=userId,
        profile=profile,
        action=action,
        entity=entity,
        start_date=startDate,
        end_date=endDate,
    )

    return success_response(data=data, status_code=200, request_id=request_id)
