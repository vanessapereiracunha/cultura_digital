from __future__ import annotations

from typing import Any, Dict, Optional

from app.infrastructure.material_pptx_exporter import slides_deck_to_pptx_bytes


class PythonPptxSlidesBuilder:
    def build(self, slides_content: Dict[str, Any], *, template_path: Optional[str] = None) -> bytes:
        return slides_deck_to_pptx_bytes(slides_content, template_path=template_path)
