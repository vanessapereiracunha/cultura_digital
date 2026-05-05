from __future__ import annotations

from app.db.supabase import supabase

from .shared import extract_response_error


async def save_slide(unit_id: str, slide_data: dict) -> str:
    slide_payload = {
        "unidade_id": unit_id,
        "titulo": slide_data.get("titulo"),
        "status": "andamento",
    }

    if slide_data.get("url_pptx"):
        slide_payload["url_pptx"] = slide_data.get("url_pptx")
    if slide_data.get("url_pdf"):
        slide_payload["url_pdf"] = slide_data.get("url_pdf")
    if slide_data.get("url_edicao"):
        slide_payload["url_edicao"] = slide_data.get("url_edicao")
    if slide_data.get("id_apresentacao"):
        slide_payload["id_apresentacao"] = slide_data.get("id_apresentacao")

    existing = get_latest_slide(unit_id)
    if existing:
        slide_id = existing["id"]
        update_slide(slide_id, slide_payload)
    else:
        response = supabase.table("slide").insert(slide_payload).execute()
        if not response.data:
            raise Exception(f"Failed to insert slide: {extract_response_error(response) or 'sem detalhes'}")
        slide_id = response.data[0]["id"]

    return slide_id


def get_latest_slide(unit_id: str) -> dict | None:
    response = (
        supabase.table("slide")
        .select("*")
        .eq("unidade_id", unit_id)
        .order("data_geracao", desc=True)
        .limit(1)
        .execute()
    )
    if not response.data:
        return None
    return response.data[0]


def get_slide_by_id(slide_id: str) -> dict | None:
    response = (
        supabase.table("slide")
        .select("*")
        .eq("id", slide_id)
        .limit(1)
        .execute()
    )
    if not response.data:
        return None
    return response.data[0]


def update_slide(slide_id: str, payload: dict, expected_updated_at: str | None = None) -> dict:
    if expected_updated_at:
        current = get_slide_by_id(slide_id)
        if not current:
            raise RuntimeError("Slide não encontrado para atualização")
        if str(current.get("updated_at")) != expected_updated_at:
            raise RuntimeError("CONFLICT_UPDATED_AT")

    response = supabase.table("slide").update(payload).eq("id", slide_id).execute()
    error_message = extract_response_error(response)
    if error_message:
        raise RuntimeError(f"DB_ERROR:{error_message}")

    updated = get_slide_by_id(slide_id)
    if not updated:
        raise RuntimeError("Slide não encontrado para atualização")

    return updated


def delete_slide(slide_id: str) -> None:
    supabase.table("slide").delete().eq("id", slide_id).execute()


def set_slide_status(slide_id: str, status: str) -> None:
    supabase.table("slide").update({"status": status}).eq("id", slide_id).execute()
