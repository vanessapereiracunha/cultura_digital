from __future__ import annotations

import json
from typing import Any, Dict


def parse_json_object(text: str) -> Dict[str, Any]:
    cleaned = text.strip()
    if cleaned.startswith("```json"):
        cleaned = cleaned.replace("```json", "").replace("```", "")
    elif cleaned.startswith("```"):
        cleaned = cleaned.replace("```", "")
    return json.loads(cleaned)

