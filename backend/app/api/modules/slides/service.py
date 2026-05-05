from __future__ import annotations

from app.db.materials_persistence import MaterialsPersistence
from app.domain.errors import AppError


def map_slide_row(row: dict) -> dict:
    slide_id = row.get("id")
    has_pptx = bool(row.get("url_pptx"))
    return {
        "id": row.get("id"),
        "status": row.get("status"),
        "updated_at": row.get("updated_at"),
        "title": row.get("titulo"),
        "pptx_url": f"/api/v1/materials/slides/{slide_id}/download/pptx" if slide_id and has_pptx else None,
        "pdf_url": f"/api/v1/materials/slides/{slide_id}/download/pdf" if slide_id else None,
        "edit_url": row.get("url_edicao"),
        "presentation_id": row.get("id_apresentacao"),
    }


def get_slide_data(unit_id: str) -> dict | None:
    row = MaterialsPersistence.get_latest_slide(unit_id)
    if not row:
        return None
    return map_slide_row(row)


def update_slide_data(slide_id: str, payload: dict) -> dict:
    expected_updated_at = payload.get("expectedUpdatedAt")
    update_payload = {
        "titulo": payload.get("title") or "",
        "url_pptx": payload.get("pptxUrl") or "",
        "url_pdf": payload.get("pdfUrl") or "",
        "url_edicao": payload.get("editUrl") or "",
        "id_apresentacao": payload.get("presentationId") or "",
        "status": payload.get("status") or "andamento",
    }
    try:
        updated = MaterialsPersistence.update_slide(slide_id, update_payload, expected_updated_at=expected_updated_at)
        return map_slide_row(updated)
    except RuntimeError as exc:
        msg = str(exc)
        if msg == "CONFLICT_UPDATED_AT":
            raise AppError(message="Conflito de atualização", status_code=409, error_code="CONFLICT")
        if msg.startswith("DB_ERROR:"):
            raise AppError(message=msg.replace("DB_ERROR:", "", 1), status_code=400, error_code="BAD_REQUEST")
        raise


def delete_slide_data(slide_id: str) -> dict[str, bool]:
    MaterialsPersistence.delete_slide(slide_id)
    return {"deleted": True}


def set_slide_status_data(slide_id: str, status: str) -> dict[str, bool]:
    MaterialsPersistence.set_slide_status(slide_id, status)
    return {"updated": True}
