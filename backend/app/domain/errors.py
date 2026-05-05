from __future__ import annotations

from dataclasses import dataclass
from typing import Optional, Dict, Any


@dataclass(frozen=True)
class AppError(Exception):
    """Base application error with protocol compliance"""
    message: str
    status_code: int = 500
    error_code: str = "INTERNAL_ERROR"
    details: Optional[Dict[str, Any]] = None

    def __str__(self) -> str:
        return self.message


class BadRequestError(AppError):
    """400 Bad Request"""
    def __init__(self, message: str, details: Optional[Dict[str, Any]] = None) -> None:
        super().__init__(
            message=message,
            status_code=400,
            error_code="BAD_REQUEST",
            details=details,
        )


class UnauthorizedError(AppError):
    """401 Unauthorized"""
    def __init__(self, message: str = "Token inválido ou expirado") -> None:
        super().__init__(
            message=message,
            status_code=401,
            error_code="UNAUTHORIZED",
        )


class ForbiddenError(AppError):
    """403 Forbidden"""
    def __init__(self, message: str = "Acesso negado") -> None:
        super().__init__(
            message=message,
            status_code=403,
            error_code="FORBIDDEN",
        )


class NotFoundError(AppError):
    """404 Not Found"""
    def __init__(self, message: str) -> None:
        super().__init__(
            message=message,
            status_code=404,
            error_code="NOT_FOUND",
        )


class GenerationLimitExceededError(AppError):
    """429 Too Many Requests - Generation limit exceeded"""
    def __init__(
        self,
        message: str = "Limite de gerações atingido",
        details: Optional[Dict[str, Any]] = None,
    ) -> None:
        super().__init__(
            message=message,
            status_code=429,
            error_code="GENERATION_LIMIT_EXCEEDED",
            details=details,
        )


class ServiceUnavailableError(AppError):
    """503 Service Unavailable"""
    def __init__(self, message: str = "Serviço indisponível") -> None:
        super().__init__(
            message=message,
            status_code=503,
            error_code="SERVICE_UNAVAILABLE",
        )


class RequestTimeoutError(AppError):
    """504 Gateway Timeout"""
    def __init__(self, message: str = "Requisição excedeu o tempo limite") -> None:
        super().__init__(
            message=message,
            status_code=504,
            error_code="REQUEST_TIMEOUT",
        )


class UpstreamError(AppError):
    """502 Bad Gateway - Upstream service error"""
    def __init__(self, message: str) -> None:
        super().__init__(
            message=message,
            status_code=502,
            error_code="UPSTREAM_ERROR",
        )


class NotConfiguredError(AppError):
    """500 Internal Server Error - Service not configured"""
    def __init__(self, message: str) -> None:
        super().__init__(
            message=message,
            status_code=500,
            error_code="INTERNAL_ERROR",
        )

