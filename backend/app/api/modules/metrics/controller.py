from __future__ import annotations

from fastapi import APIRouter, Query, Request

from app.api.response_utils import success_response
from app.api.router_helpers import get_requester_context
from app.api.modules.metrics.service import aggregate_metrics_data

metrics_router = APIRouter()


@metrics_router.get("")
async def get_metrics(
    http_request: Request,
    municipalityId: str | None = Query(default=None),
    startDate: str | None = Query(default=None),
    endDate: str | None = Query(default=None),
):
    requester = get_requester_context(http_request)
    request_id = getattr(http_request.state, "request_id", "unknown")

    data = aggregate_metrics_data(requester, municipalityId, startDate, endDate)
    return success_response(data=data, request_id=request_id)
