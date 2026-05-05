from __future__ import annotations

from fastapi import APIRouter, Request

from app.api.response_utils import success_response
from app.api.router_helpers import get_requester_context
from app.models.unit import UnitSuggestionRequest
from app.services.material_jobs import MaterialJobService

unit_router = APIRouter()


@unit_router.post("/suggest")
async def suggest_units(request: UnitSuggestionRequest, http_request: Request):
    request_id = getattr(http_request.state, "request_id", "unknown")
    requester = get_requester_context(http_request)

    job = MaterialJobService.enqueue(
        professor_id=str(requester["id"]),
        material_type="unit",
        payload=request.model_dump(),
    )

    return success_response(data=job.model_dump(), status_code=202, request_id=request_id)
