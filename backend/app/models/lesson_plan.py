from pydantic import BaseModel
from typing import Dict, Optional

class LessonPlanRequest(BaseModel):
    # Frontend sends: materialType, unitId, unitName, serieAno
    # Map to backend needs: disciplina, unidade, serieAno, descricao
    unitId: str
    unitName: str
    serieAno: str
    materialType: Optional[str] = None
    # Optional/fallback fields for context
    disciplina: Optional[str] = None
    descricao: Optional[str] = None

class LessonPlanResponse(BaseModel):
    id: Optional[str] = None
    status: Optional[str] = None
    updatedAt: Optional[str] = None
    conteudo: Dict[str, object]
