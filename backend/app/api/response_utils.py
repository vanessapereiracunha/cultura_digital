"""
Utilities for formatting responses according to the protocol.
"""
from typing import Any, Dict, Optional
from datetime import datetime
from app.domain.schemas import SuccessResponse, ErrorResponse, ResponseMeta, ErrorDetail


def success_response(
    data: Any,
    status_code: int = 200,
    request_id: str = "unknown",
) -> SuccessResponse:
    """Format a successful response"""
    return SuccessResponse(
        status="success",
        statusCode=status_code,
        data=data,
        meta=ResponseMeta(
            timestamp=datetime.utcnow(),
            requestId=request_id,
            version="1.0",
        ),
    )


def error_response(
    error_code: str,
    message: str,
    status_code: int = 500,
    details: Optional[Dict[str, Any]] = None,
    request_id: str = "unknown",
) -> ErrorResponse:
    """Format an error response"""
    return ErrorResponse(
        status="error",
        statusCode=status_code,
        error=ErrorDetail(
            code=error_code,
            message=message,
            details=details,
        ),
        meta=ResponseMeta(
            timestamp=datetime.utcnow(),
            requestId=request_id,
            version="1.0",
        ),
    )
