from enum import Enum
from typing import Any, Dict, Optional

from pydantic import BaseModel, Field


class JobStatus(str, Enum):
    QUEUED = "queued"
    PROCESSING = "processing"
    SUCCEEDED = "succeeded"
    FAILED = "failed"


class EnqueueMaterialJobRequest(BaseModel):
    materialType: str = Field(..., description="activity | lesson_plan | slides | unit")
    payload: Dict[str, Any]


class MaterialJobResponse(BaseModel):
    id: str
    professorId: str
    status: JobStatus
    materialType: str
    payload: Dict[str, Any]
    result: Optional[Dict[str, Any]] = None
    error: Optional[Dict[str, Any]] = None
    attempts: int = 0
    createdAt: Optional[str] = None
    updatedAt: Optional[str] = None
