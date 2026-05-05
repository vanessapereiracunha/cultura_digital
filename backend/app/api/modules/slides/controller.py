from __future__ import annotations

from io import BytesIO

from fastapi import APIRouter, Request
from fastapi.responses import StreamingResponse

from app.api.modules.slides.schemas import RenderHtmlPayload, UpdateSlidePayload, UpdateStatusPayload
from app.api.modules.slides.service import (
    delete_slide_data,
    get_slide_data,
    map_slide_row,
    set_slide_status_data,
    update_slide_data,
)
from app.api.modules.audit.service import try_create_audit_record
from app.api.modules.units_management.service import ensure_unit_access
from app.api.response_utils import success_response
from app.api.router_helpers import get_requester_context
from app.db.materials_persistence import MaterialsPersistence
from app.domain.errors import NotFoundError
from app.models.slides import SlidesRequest
from app.services.material_jobs import MaterialJobService

slides_router = APIRouter()


def _ensure_slide_access(requester: dict, slide_id: str) -> None:
    row = MaterialsPersistence.get_slide_by_id(slide_id)
    if not row:
        raise NotFoundError("Slides não encontrados")

    unit_id = row.get("unidade_id")
    if not isinstance(unit_id, str) or not unit_id.strip():
        raise NotFoundError("Slides sem vínculo de unidade")

    ensure_unit_access(requester, unit_id)


@slides_router.get("/{slide_id}")
async def get_slides_by_id(slide_id: str, http_request: Request):
    requester = get_requester_context(http_request)
    request_id = getattr(http_request.state, "request_id", "unknown")
    _ensure_slide_access(requester, slide_id)
    row = MaterialsPersistence.get_slide_by_id(slide_id)
    if not row:
        raise NotFoundError("Slides não encontrados")
    return success_response(data=map_slide_row(row), status_code=200, request_id=request_id)


@slides_router.get("/{slide_id}/download/pdf")
async def download_slides_pdf(slide_id: str, http_request: Request):
    requester = get_requester_context(http_request)
    _ensure_slide_access(requester, slide_id)
    row = MaterialsPersistence.get_slide_by_id(slide_id)
    if not row:
        raise NotFoundError("Slides não encontrados")
    url_pdf = row.get("url_pdf") or ""
    if not isinstance(url_pdf, str) or "/api/files/output/" not in url_pdf:
        raise NotFoundError("PDF não disponível")
    rel = url_pdf.split("/api/files/output/", 1)[-1].lstrip("/")
    file_path = f"output/{rel}"
    try:
        with open(file_path, "rb") as f:
            data = f.read()
    except FileNotFoundError:
        raise NotFoundError("PDF não encontrado")

    filename = f"slides-{slide_id}.pdf"
    return StreamingResponse(
        BytesIO(data),
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@slides_router.get("/{slide_id}/download/pptx")
async def download_slides_pptx(slide_id: str, http_request: Request):
    requester = get_requester_context(http_request)
    _ensure_slide_access(requester, slide_id)
    row = MaterialsPersistence.get_slide_by_id(slide_id)
    if not row:
        raise NotFoundError("Slides não encontrados")
    url_pptx = row.get("url_pptx") or ""
    if not isinstance(url_pptx, str) or "/api/files/output/" not in url_pptx:
        raise NotFoundError("PPTX não disponível")
    rel = url_pptx.split("/api/files/output/", 1)[-1].lstrip("/")
    file_path = f"output/{rel}"
    try:
        with open(file_path, "rb") as f:
            data = f.read()
    except FileNotFoundError:
        raise NotFoundError("PPTX não encontrado")

    filename = f"slides-{slide_id}.pptx"
    return StreamingResponse(
        BytesIO(data),
        media_type="application/vnd.openxmlformats-officedocument.presentationml.presentation",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@slides_router.post("/{slide_id}/render/pdf")
async def render_pdf_from_html(slide_id: str, payload: RenderHtmlPayload, http_request: Request):
    requester = get_requester_context(http_request)
    _ensure_slide_access(requester, slide_id)
    html = payload.html or ""
    if not isinstance(html, str) or not html.strip():
        raise NotFoundError("HTML inválido")
    from pathlib import Path
    from app.infrastructure.reveal_pdf_exporter import render_reveal_deck_to_pdf_async

    tmp_dir = Path("output") / "slides" / "tmp_render"
    tmp_dir.mkdir(parents=True, exist_ok=True)
    out_path = tmp_dir / f"{slide_id}.pdf"
    await render_reveal_deck_to_pdf_async(
        reveal_html=html,
        pdf_path=out_path,
        width=1920,
        height=1080,
        device_scale_factor=1.0,
    )
    with open(out_path, "rb") as f:
        data = f.read()
    return StreamingResponse(
        BytesIO(data),
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="slides-{slide_id}.pdf"'},
    )


@slides_router.post("/{slide_id}/render/pptx")
async def render_pptx_from_html(slide_id: str, payload: RenderHtmlPayload, http_request: Request):
    requester = get_requester_context(http_request)
    _ensure_slide_access(requester, slide_id)
    deck = payload.deck or None
    editable = bool(payload.editable)
    if editable and isinstance(deck, dict) and deck:
        from pathlib import Path
        from app.infrastructure.material_pptx_exporter import slides_deck_to_pptx_bytes
        template_path = None
        maybe_template = Path("assets") / "slides_template.potx"
        if maybe_template.exists():
            template_path = str(maybe_template)
        data = slides_deck_to_pptx_bytes(deck=deck, template_path=template_path, reveal_html=payload.html)
    else:
        html = payload.html or ""
        if not isinstance(html, str) or not html.strip():
            raise NotFoundError("HTML inválido")
        from app.infrastructure.material_pptx_exporter import reveal_html_to_pptx_bytes_async
        data = await reveal_html_to_pptx_bytes_async(reveal_html=html, width=1920, height=1080, device_scale_factor=1.0)
    import time
    filename = f"slides-{slide_id}-{int(time.time())}.pptx"
    return StreamingResponse(
        BytesIO(data),
        media_type="application/vnd.openxmlformats-officedocument.presentationml.presentation",
        headers={
            "Content-Disposition": f'attachment; filename="{filename}"',
            "Cache-Control": "no-store, max-age=0",
            "Pragma": "no-cache",
        },
    )


@slides_router.post("/generate")
async def generate_slides(request: SlidesRequest, http_request: Request):
    request_id = getattr(http_request.state, "request_id", "unknown")
    requester = get_requester_context(http_request)
    ensure_unit_access(requester, request.unitId)

    job = MaterialJobService.enqueue(
        professor_id=str(requester["id"]),
        material_type="slides",
        payload=request.model_dump(),
    )

    return success_response(data=job.model_dump(), status_code=202, request_id=request_id)


@slides_router.get("/generate/{unit_id}")
async def get_slides(unit_id: str, http_request: Request):
    requester = get_requester_context(http_request)
    request_id = getattr(http_request.state, "request_id", "unknown")
    ensure_unit_access(requester, unit_id)
    data = get_slide_data(unit_id)
    return success_response(data=data, status_code=200, request_id=request_id)


@slides_router.put("/{slide_id}")
async def update_slides(slide_id: str, payload: UpdateSlidePayload, http_request: Request):
    requester = get_requester_context(http_request)
    request_id = getattr(http_request.state, "request_id", "unknown")
    _ensure_slide_access(requester, slide_id)
    current = MaterialsPersistence.get_slide_by_id(slide_id)
    data = update_slide_data(slide_id, payload.model_dump())
    try_create_audit_record(
        user_id=str(requester["id"]),
        profile=str(requester.get("profile") or "professor"),
        action="UPDATE_SLIDES",
        entity="SLIDE",
        entity_id=slide_id,
        details={
            "slideId": slide_id,
            "title": data.get("title"),
            "previousTitle": current.get("titulo") if isinstance(current, dict) else None,
            "status": data.get("status"),
        },
    )
    return success_response(data=data, status_code=200, request_id=request_id)


@slides_router.delete("/{slide_id}")
async def delete_slides(slide_id: str, http_request: Request):
    requester = get_requester_context(http_request)
    request_id = getattr(http_request.state, "request_id", "unknown")
    _ensure_slide_access(requester, slide_id)
    current = MaterialsPersistence.get_slide_by_id(slide_id)
    data = delete_slide_data(slide_id)
    try_create_audit_record(
        user_id=str(requester["id"]),
        profile=str(requester.get("profile") or "professor"),
        action="DELETE_SLIDES",
        entity="SLIDE",
        entity_id=slide_id,
        details={
            "slideId": slide_id,
            "title": current.get("titulo") if isinstance(current, dict) else None,
            "status": current.get("status") if isinstance(current, dict) else None,
        },
    )
    return success_response(data=data, status_code=200, request_id=request_id)


@slides_router.patch("/{slide_id}/status")
async def set_slides_status(slide_id: str, payload: UpdateStatusPayload, http_request: Request):
    requester = get_requester_context(http_request)
    request_id = getattr(http_request.state, "request_id", "unknown")
    _ensure_slide_access(requester, slide_id)
    data = set_slide_status_data(slide_id, payload.status)
    return success_response(data=data, status_code=200, request_id=request_id)
