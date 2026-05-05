from pydantic import BaseModel
from typing import List, Optional

class UnitSuggestionRequest(BaseModel):
    # Frontend sends: materialType, subjectId, subjectName, serieAno, area
    # Map to backend needs: disciplina, serieAno
    subjectId: str
    subjectName: str
    serieAno: str
    materialType: Optional[str] = None
    area: Optional[str] = None
    # Fallback for old format
    disciplina: Optional[str] = None

class UnitSuggestion(BaseModel):
    nome: str
    descricao: str

class UnitSuggestionResponse(BaseModel):
    sugestoes: List[UnitSuggestion]
