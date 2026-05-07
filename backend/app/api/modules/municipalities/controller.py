from __future__ import annotations

from functools import partial
from io import BytesIO

import anyio
from fastapi import APIRouter, File, Request, UploadFile
from fastapi.responses import StreamingResponse

from app.api.modules.audit.service import try_create_audit_record
from app.api.response_utils import success_response
from app.api.router_helpers import ensure_ipaags, get_requester_context
from app.api.modules.municipalities.service import (
    get_letterhead_local_path,
    get_municipality_letterhead_data,
    list_municipality_assets_data,
    list_municipalities_data,
    list_schools_data,
    save_municipality_letterhead_data,
)
from app.infrastructure.material_pdf_exporter import lesson_plan_to_pdf_bytes, letterhead_template_to_pdf_bytes

municipalities_router = APIRouter()


@municipalities_router.get("")
async def list_municipalities(http_request: Request):
    get_requester_context(http_request)
    request_id = getattr(http_request.state, "request_id", "unknown")

    return success_response(data=list_municipalities_data(), request_id=request_id)


@municipalities_router.get("/assets")
async def list_municipalities_assets(http_request: Request):
    requester = get_requester_context(http_request)
    ensure_ipaags(requester)
    request_id = getattr(http_request.state, "request_id", "unknown")
    return success_response(data=list_municipality_assets_data(), request_id=request_id)


@municipalities_router.get("/{municipality_id}/letterhead")
async def get_municipality_letterhead(municipality_id: str, http_request: Request):
    get_requester_context(http_request)
    request_id = getattr(http_request.state, "request_id", "unknown")
    return success_response(
        data=get_municipality_letterhead_data(municipality_id),
        request_id=request_id,
    )


@municipalities_router.get("/{municipality_id}/schools")
async def list_municipality_schools(municipality_id: str, http_request: Request):
    requester = get_requester_context(http_request)
    ensure_ipaags(requester)
    request_id = getattr(http_request.state, "request_id", "unknown")
    return success_response(data=list_schools_data(municipality_id), request_id=request_id)


@municipalities_router.post("/{municipality_id}/letterhead")
async def upload_municipality_letterhead(
    municipality_id: str,
    http_request: Request,
    file: UploadFile = File(...),
):
    requester = get_requester_context(http_request)
    ensure_ipaags(requester)
    request_id = getattr(http_request.state, "request_id", "unknown")
    data = await save_municipality_letterhead_data(municipality_id, file)
    try_create_audit_record(
        user_id=str(requester["id"]),
        profile=str(requester.get("profile") or "ipaags"),
        action="UPLOAD_LETTERHEAD",
        entity="PAPEL_TIMBRADO",
        entity_id=municipality_id,
        details={
            "municipalityId": municipality_id,
            "filename": data.get("filename"),
            "size": data.get("size"),
        },
    )
    return success_response(data=data, request_id=request_id, status_code=201)


@municipalities_router.get("/{municipality_id}/preview")
async def preview_document_pdf(municipality_id: str, http_request: Request):
    get_requester_context(http_request)
    letterhead_path = get_letterhead_local_path(municipality_id)

    content = {
        "titulo": "Pré-visualização",
        "duracao": "50min",
        "serieAno": "5º ano",
        "objetivos": ["Objetivo 1", "Objetivo 2"],
        "conteudoProgramatico": ["Conteúdo 1", "Conteúdo 2"],
        "estrategiasEnsino": ["Estratégia 1", "Estratégia 2"],
        "bncc": ["EF01LP01"],
        "avaliacao": "Avaliação exemplo",
        "recursos": ["Recurso 1"],
        "referencias": ["Referência 1"],
    }

    pdf_bytes, renderer = await anyio.to_thread.run_sync(
        partial(lesson_plan_to_pdf_bytes, content, letterhead_path=letterhead_path, logo_path=None)
    )
    filename = f"preview-{municipality_id}.pdf"
    return StreamingResponse(
        BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'inline; filename="{filename}"',
            "Cache-Control": "no-store",
            "Pragma": "no-cache",
            "X-PDF-Renderer": renderer,
        },
    )


@municipalities_router.get("/letterhead-template")
async def letterhead_template_pdf(http_request: Request):
    get_requester_context(http_request)
    pdf_bytes = letterhead_template_to_pdf_bytes()
    filename = "modelo-papel-timbrado.pdf"
    return StreamingResponse(
        BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'inline; filename="{filename}"',
            "Cache-Control": "no-store",
            "Pragma": "no-cache",
        },
    )
