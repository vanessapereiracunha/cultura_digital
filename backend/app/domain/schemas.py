"""
Global response schemas following the API protocol.
All responses must follow this structure.
"""
from datetime import datetime
from typing import Any, Dict, Optional
from pydantic import BaseModel, Field


class ResponseMeta(BaseModel):
    """Metadata included in every response"""
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    requestId: str
    version: str = "1.0"


class SuccessResponse(BaseModel):
    """Standard success response wrapper"""
    status: str = "success"
    statusCode: int = 200
    data: Any
    meta: ResponseMeta


class ErrorDetail(BaseModel):
    """Detailed error information"""
    code: str  # Machine-readable error code
    message: str  # User-friendly message
    details: Optional[Dict[str, Any]] = None  # Additional context


class ErrorResponse(BaseModel):
    """Standard error response wrapper"""
    status: str = "error"
    statusCode: int
    error: ErrorDetail
    meta: ResponseMeta


class RateLimitInfo(BaseModel):
    """Rate limit information to be added to response headers"""
    limit: int
    remaining: int
    reset: int  # Unix timestamp


# Error codes enumeration
class ErrorCode:
    """All possible error codes in the system"""
    INVALID_REQUEST = "INVALID_REQUEST"
    UNAUTHORIZED = "UNAUTHORIZED"
    FORBIDDEN = "FORBIDDEN"
    NOT_FOUND = "NOT_FOUND"
    GENERATION_LIMIT_EXCEEDED = "GENERATION_LIMIT_EXCEEDED"
    SERVICE_UNAVAILABLE = "SERVICE_UNAVAILABLE"
    REQUEST_TIMEOUT = "REQUEST_TIMEOUT"
    INTERNAL_ERROR = "INTERNAL_ERROR"
    UPSTREAM_ERROR = "UPSTREAM_ERROR"
    BAD_REQUEST = "BAD_REQUEST"
