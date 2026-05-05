from __future__ import annotations

import re
from typing import Any, Mapping


_ALTERNATIVE_PREFIX_RE = re.compile(r"^\s*(?:\(?[A-Da-d]\)?\s*[\)\.\:\-]?\s+)+")


def as_dict(value: Any) -> dict:
    if isinstance(value, dict):
        return value
    if isinstance(value, Mapping):
        return dict(value)
    if hasattr(value, "model_dump"):
        dumped = value.model_dump()
        return dumped if isinstance(dumped, dict) else {}
    if hasattr(value, "to_dict"):
        dumped = value.to_dict()
        return dumped if isinstance(dumped, dict) else {}
    return {}


def as_list(value: Any) -> list[Any]:
    return value if isinstance(value, list) else []


def as_str_list(value: Any) -> list[str]:
    if not isinstance(value, list):
        return []
    return [str(item) for item in value if isinstance(item, str) and item.strip()]


def pick_str(data: dict, *keys: str, default: str = "") -> str:
    for key in keys:
        value = data.get(key)
        if isinstance(value, str) and value.strip():
            return value
    return default


def normalize_alternative(text: str) -> str:
    normalized = text.strip()
    previous = None
    while normalized and normalized != previous:
        previous = normalized
        normalized = _ALTERNATIVE_PREFIX_RE.sub("", normalized).strip()
    return normalized


def normalize_alternatives(alternatives: list[str]) -> list[str]:
    return [normalize_alternative(item) for item in alternatives if item.strip()]


def resolve_correct(alternatives: list[str], correct_value: str) -> str:
    normalized_correct = (correct_value or "").strip()
    match = re.match(r"^\s*\(?([A-Da-d])\)?(?:\s*[\)\.\:\-])?\s*$", normalized_correct)
    if match:
        idx = ord(match.group(1).upper()) - ord("A")
        if 0 <= idx < len(alternatives):
            return alternatives[idx]

    normalized_by_text = normalize_alternative(normalized_correct)
    for alt in alternatives:
        if alt == normalized_by_text:
            return alt

    return alternatives[0] if alternatives else ""


def extract_response_error(response: Any) -> str | None:
    direct = getattr(response, "error", None)
    if direct:
        return str(direct)

    if hasattr(response, "model_dump"):
        try:
            dumped = response.model_dump()
            if isinstance(dumped, dict):
                err = dumped.get("error") or dumped.get("message")
                if err:
                    return str(err)
        except Exception:
            pass

    return None
