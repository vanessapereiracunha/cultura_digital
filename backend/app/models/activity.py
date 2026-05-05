from pydantic import BaseModel
from typing import Dict, Optional

class ActivityRequest(BaseModel):
    # Frontend sends: materialType, unitId, unitName
    # Map to backend needs: disciplina, assunto, nivel
    unitId: str
    unitName: str
    materialType: Optional[str] = None
    # Optional/fallback fields
    disciplina: Optional[str] = None
    assunto: Optional[str] = None
    nivel: Optional[str] = "intermediário"

class ActivityResponse(BaseModel):
    id: Optional[str] = None
    status: Optional[str] = None
    updatedAt: Optional[str] = None
    content: Dict[str, object]
