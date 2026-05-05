from __future__ import annotations

import hashlib
import os
from pathlib import Path

from fastapi import UploadFile

from app.api.router_helpers import extract_response_data, extract_response_error
from app.db.supabase import supabase
from app.domain.errors import AppError

_LETTERHEAD_EXTS = (".png", ".jpg", ".jpeg")
_ASSET_CACHE_DIR = Path("output") / "assets_cache"
_DEFAULT_BUCKET = os.getenv("MUNICIPALITY_ASSETS_BUCKET", "municipality-assets")
_LETTERHEAD_ROW_NAME = "papel_timbrado"
_LOGO_ROW_NAME = "logo"
_LETTERHEAD_ALIASES = {"papel_timbrado", "papel timbrado", "timbre", "letterhead"}
_LOGO_ALIASES = {"logo", "logotipo"}


def _asset_type_to_label(asset_type: str) -> str:
    return "papel timbrado" if asset_type == "letterhead" else "logo"


def _ensure_bucket_exists(bucket: str) -> None:
    try:
        buckets = supabase.storage.list_buckets() or []
        if any(getattr(b, "name", None) == bucket or (isinstance(b, dict) and b.get("name") == bucket) for b in buckets):
            return
    except Exception:
        pass

    try:
        supabase.storage.create_bucket(bucket, bucket, {"public": False})
    except Exception:
        return


def _read_papel_timbrado_row(municipality_id: str, asset_names: set[str]) -> dict | None:
    response = (
        supabase.table("papel_timbrado")
        .select("id, municipio_id, nome, arquivo_url, ativo, criado_em")
        .eq("municipio_id", municipality_id)
        .in_("nome", sorted(asset_names))
        .eq("ativo", True)
        .order("criado_em", desc=True)
        .limit(1)
        .execute()
    )
    error_message = extract_response_error(response)
    if error_message:
        lowered = error_message.lower()
        if "papel_timbrado" in lowered and "does not exist" in lowered:
            return None
        raise AppError(message=error_message, status_code=400, error_code="BAD_REQUEST")

    rows = extract_response_data(response) or []
    if not rows:
        return None
    return rows[0]


def _build_cache_path(municipality_id: str, asset_type: str, object_path: str, created_at: str | None) -> Path:
    ext = Path(object_path).suffix.lower()
    if ext not in _LETTERHEAD_EXTS:
        ext = ".png"
    digest = hashlib.sha256(f"{municipality_id}:{asset_type}:{object_path}:{created_at or ''}".encode("utf-8")).hexdigest()[:16]
    return _ASSET_CACHE_DIR / f"{municipality_id}-{asset_type}-{digest}{ext}"


def _download_asset_to_cache(row: dict, asset_type: str) -> str | None:
    bucket = _DEFAULT_BUCKET
    object_path = str(row.get("arquivo_url") or "").strip()
    if not object_path:
        return None

    _ASSET_CACHE_DIR.mkdir(parents=True, exist_ok=True)
    cache_path = _build_cache_path(
        municipality_id=str(row.get("municipio_id") or ""),
        asset_type=asset_type,
        object_path=object_path,
        created_at=str(row.get("criado_em") or ""),
    )
    if cache_path.exists() and cache_path.stat().st_size > 0:
        return str(cache_path)

    try:
        data = supabase.storage.from_(bucket).download(object_path)
    except Exception:
        return None

    try:
        cache_path.write_bytes(data)
        return str(cache_path)
    except Exception:
        return None


def get_letterhead_local_path(municipality_id: str | None) -> str | None:
    if not municipality_id:
        return None
    if supabase is None:
        raise AppError(message="Supabase não configurado", status_code=503, error_code="SERVICE_UNAVAILABLE")
    row = _read_papel_timbrado_row(municipality_id, _LETTERHEAD_ALIASES)
    if not row:
        return None
    return _download_asset_to_cache(row, "letterhead")


def get_logo_local_path(municipality_id: str | None) -> str | None:
    if not municipality_id:
        return None
    if supabase is None:
        raise AppError(message="Supabase não configurado", status_code=503, error_code="SERVICE_UNAVAILABLE")
    row = _read_papel_timbrado_row(municipality_id, _LOGO_ALIASES)
    if not row:
        return None
    return _download_asset_to_cache(row, "logo")


def list_municipalities_data() -> list[dict[str, str | None]]:
    if supabase is None:
        return []
    response = (
        supabase.table("municipio")
        .select("id, nome, uf")
        .order("nome")
        .execute()
    )

    error_message = extract_response_error(response)
    if error_message:
        raise AppError(message=error_message, status_code=400, error_code="BAD_REQUEST")

    rows = extract_response_data(response) or []
    return [
        {
            "id": row.get("id"),
            "name": row.get("nome"),
            "state": row.get("uf"),
        }
        for row in rows
    ]


def list_municipality_assets_data() -> list[dict[str, object]]:
    if supabase is None:
        return []

    response = (
        supabase.table("papel_timbrado")
        .select("municipio_id, nome")
        .eq("ativo", True)
        .execute()
    )
    error_message = extract_response_error(response)
    if error_message:
        lowered = error_message.lower()
        if "papel_timbrado" in lowered and "does not exist" in lowered:
            return []
        raise AppError(message=error_message, status_code=400, error_code="BAD_REQUEST")

    rows = extract_response_data(response) or []
    status_map: dict[str, dict[str, object]] = {}
    for row in rows:
        municipio_id = row.get("municipio_id")
        asset_name = row.get("nome")
        if not isinstance(municipio_id, str) or not municipio_id.strip():
            continue
        if municipio_id not in status_map:
            status_map[municipio_id] = {"municipalityId": municipio_id, "hasLetterhead": False, "hasLogo": False}
        if isinstance(asset_name, str) and asset_name in _LETTERHEAD_ALIASES:
            status_map[municipio_id]["hasLetterhead"] = True

    return [status_map[k] for k in sorted(status_map.keys())]


def list_schools_data(municipality_id: str) -> list[dict[str, str]]:
    if not municipality_id.strip():
        raise AppError(message="Município inválido", status_code=400, error_code="BAD_REQUEST")
    if supabase is None:
        raise AppError(message="Supabase não configurado", status_code=503, error_code="SERVICE_UNAVAILABLE")

    response = (
        supabase.table("escola")
        .select("id, nome")
        .eq("municipio_id", municipality_id)
        .order("nome")
        .execute()
    )
    error_message = extract_response_error(response)
    if error_message:
        raise AppError(message=error_message, status_code=400, error_code="BAD_REQUEST")
    rows = extract_response_data(response) or []
    return [{"id": str(r.get("id")), "name": str(r.get("nome") or "")} for r in rows if r.get("id")]


def get_municipality_letterhead_data(municipality_id: str) -> dict:
    if not municipality_id.strip():
        raise AppError(message="Município inválido", status_code=400, error_code="BAD_REQUEST")
    if supabase is None:
        raise AppError(message="Supabase não configurado", status_code=503, error_code="SERVICE_UNAVAILABLE")

    row = _read_papel_timbrado_row(municipality_id, _LETTERHEAD_ALIASES)
    if not row:
        return {"exists": False, "municipalityId": municipality_id}

    bucket = _DEFAULT_BUCKET
    object_path = str(row.get("arquivo_url") or "")
    try:
        signed = supabase.storage.from_(bucket).create_signed_url(object_path, 60 * 30) or {}
        url = signed.get("signedURL") or signed.get("signedUrl") or signed.get("signed_url")
    except Exception:
        url = None

    filename = Path(object_path).name if object_path else None
    payload = {"exists": True, "municipalityId": municipality_id}
    if filename:
        payload["filename"] = filename
    if url:
        payload["url"] = url
    return payload


async def save_municipality_letterhead_data(municipality_id: str, file: UploadFile) -> dict:
    if not municipality_id.strip():
        raise AppError(message="Município inválido", status_code=400, error_code="BAD_REQUEST")
    if supabase is None:
        raise AppError(message="Supabase não configurado", status_code=503, error_code="SERVICE_UNAVAILABLE")

    original_name = file.filename or ""
    ext = Path(original_name).suffix.lower()
    if ext not in _LETTERHEAD_EXTS:
        raise AppError(
            message="Formato inválido. Envie PNG ou JPG.",
            status_code=400,
            error_code="BAD_REQUEST",
        )

    content = await file.read()
    if not content:
        raise AppError(message="Arquivo vazio", status_code=400, error_code="BAD_REQUEST")

    bucket = _DEFAULT_BUCKET
    _ensure_bucket_exists(bucket)
    object_path = f"{municipality_id}/papel_timbrado{ext}"

    try:
        supabase.storage.from_(bucket).upload(
            object_path,
            content,
            {"content-type": file.content_type or "image/png", "upsert": "true"},
        )
    except Exception as exc:
        raise AppError(message=f"Falha ao enviar {_asset_type_to_label('letterhead')} para o storage", status_code=500, error_code="INTERNAL_ERROR") from exc

    try:
        supabase.table("papel_timbrado").update({"ativo": False}).eq("municipio_id", municipality_id).in_("nome", sorted(_LETTERHEAD_ALIASES)).eq("ativo", True).execute()
    except Exception:
        pass

    insert_payload = {
        "municipio_id": municipality_id,
        "nome": _LETTERHEAD_ROW_NAME,
        "arquivo_url": object_path,
        "ativo": True,
    }
    response = supabase.table("papel_timbrado").insert(insert_payload).execute()
    error_message = extract_response_error(response)
    if error_message:
        raise AppError(message=error_message, status_code=400, error_code="BAD_REQUEST")

    refreshed = get_municipality_letterhead_data(municipality_id)
    return {
        "uploaded": True,
        "municipalityId": municipality_id,
        "filename": Path(object_path).name,
        "url": refreshed.get("url"),
        "size": len(content),
    }


def get_municipality_logo_data(municipality_id: str) -> dict:
    if not municipality_id.strip():
        raise AppError(message="Município inválido", status_code=400, error_code="BAD_REQUEST")
    if supabase is None:
        raise AppError(message="Supabase não configurado", status_code=503, error_code="SERVICE_UNAVAILABLE")

    row = _read_papel_timbrado_row(municipality_id, _LOGO_ALIASES)
    if not row:
        return {"exists": False, "municipalityId": municipality_id}

    bucket = _DEFAULT_BUCKET
    object_path = str(row.get("arquivo_url") or "")
    try:
        signed = supabase.storage.from_(bucket).create_signed_url(object_path, 60 * 30) or {}
        url = signed.get("signedURL") or signed.get("signedUrl") or signed.get("signed_url")
    except Exception:
        url = None

    filename = Path(object_path).name if object_path else None
    payload = {"exists": True, "municipalityId": municipality_id}
    if filename:
        payload["filename"] = filename
    if url:
        payload["url"] = url
    return payload


async def save_municipality_logo_data(municipality_id: str, file: UploadFile) -> dict:
    if not municipality_id.strip():
        raise AppError(message="Município inválido", status_code=400, error_code="BAD_REQUEST")
    if supabase is None:
        raise AppError(message="Supabase não configurado", status_code=503, error_code="SERVICE_UNAVAILABLE")

    original_name = file.filename or ""
    ext = Path(original_name).suffix.lower()
    if ext not in _LETTERHEAD_EXTS:
        raise AppError(
            message="Formato inválido. Envie PNG ou JPG.",
            status_code=400,
            error_code="BAD_REQUEST",
        )

    content = await file.read()
    if not content:
        raise AppError(message="Arquivo vazio", status_code=400, error_code="BAD_REQUEST")

    bucket = _DEFAULT_BUCKET
    _ensure_bucket_exists(bucket)
    object_path = f"{municipality_id}/logo{ext}"

    try:
        supabase.storage.from_(bucket).upload(
            object_path,
            content,
            {"content-type": file.content_type or "image/png", "upsert": "true"},
        )
    except Exception as exc:
        raise AppError(message=f"Falha ao enviar {_asset_type_to_label('logo')} para o storage", status_code=500, error_code="INTERNAL_ERROR") from exc

    try:
        supabase.table("papel_timbrado").update({"ativo": False}).eq("municipio_id", municipality_id).in_("nome", sorted(_LOGO_ALIASES)).eq("ativo", True).execute()
    except Exception:
        pass

    insert_payload = {
        "municipio_id": municipality_id,
        "nome": _LOGO_ROW_NAME,
        "arquivo_url": object_path,
        "ativo": True,
    }
    response = supabase.table("papel_timbrado").insert(insert_payload).execute()
    error_message = extract_response_error(response)
    if error_message:
        raise AppError(message=error_message, status_code=400, error_code="BAD_REQUEST")

    refreshed = get_municipality_logo_data(municipality_id)
    return {
        "uploaded": True,
        "municipalityId": municipality_id,
        "filename": Path(object_path).name,
        "url": refreshed.get("url"),
        "size": len(content),
    }
