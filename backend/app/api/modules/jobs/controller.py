import os

from fastapi import APIRouter, Request

from app.api.response_utils import success_response
from app.models.job import EnqueueMaterialJobRequest
from app.services.material_jobs import MaterialJobService
from app.api.modules.jobs.service import require_professor_id, validate_manual_process_request

jobs_router = APIRouter()


@jobs_router.post("/materials", status_code=202)
async def enqueue_material_job(request: EnqueueMaterialJobRequest, http_request: Request):
    request_id = getattr(http_request.state, "request_id", "unknown")
    professor_id = require_professor_id(http_request)
    job = MaterialJobService.enqueue(professor_id, request.materialType, request.payload)

    return success_response(
        data=job.model_dump(),
        status_code=202,
        request_id=request_id,
    )


@jobs_router.get("/{job_id}")
async def get_material_job(job_id: str, http_request: Request):
    request_id = getattr(http_request.state, "request_id", "unknown")
    professor_id = require_professor_id(http_request)
    job = MaterialJobService.get(job_id, professor_id)

    return success_response(
        data=job.model_dump(),
        status_code=200,
        request_id=request_id,
    )


@jobs_router.post("/process-next")
async def process_next_job(http_request: Request):
    request_id = getattr(http_request.state, "request_id", "unknown")
    can_process, message = validate_manual_process_request(http_request)

    if not can_process:
        return success_response(
            data={"processed": False, "message": message},
            status_code=403,
            request_id=request_id,
        )

    job = await MaterialJobService.process_next()

    if not job:
        return success_response(
            data={"processed": False, "message": "Nenhum job pendente"},
            status_code=200,
            request_id=request_id,
        )

    return success_response(
        data={"processed": True, "job": job.model_dump()},
        status_code=200,
        request_id=request_id,
    )
