"""
Middleware for request/response handling following the protocol.
Handles request IDs, rate limiting headers, and response formatting.
"""
import uuid
import time
import re
import json
from urllib.parse import unquote_plus
from datetime import datetime, timedelta
from typing import Callable
from fastapi import Request, Response
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.types import ASGIApp
from app.api.auth_utils import extract_user_id_from_auth_header
from app.api.response_utils import error_response
from app.security_config import SecurityConfig


class RequestIdMiddleware(BaseHTTPMiddleware):
    """
    Middleware that adds request ID tracking.
    Generates x-request-id if not provided, echoes back in response.
    """
    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        # Get or generate request ID
        request_id = self._normalize_request_id(request.headers.get("x-request-id"))
        request.state.request_id = request_id
        
        # Call next middleware/handler
        response = await call_next(request)
        
        # Add request ID to response headers
        response.headers["x-request-id"] = request_id
        
        return response

    @staticmethod
    def _normalize_request_id(request_id: str | None) -> str:
        if not request_id:
            return str(uuid.uuid4())
        # Allow only safe chars and cap length to avoid header/log injection.
        cleaned = request_id.strip()
        if len(cleaned) > 128:
            return str(uuid.uuid4())
        if not re.fullmatch(r"[A-Za-z0-9_.:/-]{1,128}", cleaned):
            return str(uuid.uuid4())
        return cleaned


class RequestHardeningMiddleware(BaseHTTPMiddleware):
    """
    Blocks abusive payload sizes and suspicious write content-types early.
    """

    WRITE_METHODS = {"POST", "PUT", "PATCH", "DELETE"}

    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        if request.method.upper() in self.WRITE_METHODS:
            content_length = request.headers.get("content-length")
            if content_length:
                try:
                    length = int(content_length)
                except ValueError:
                    length = -1
                if length < 0:
                    return self._reject(request, 400, "BAD_REQUEST", "Content-Length inválido")
                if length > SecurityConfig.MAX_REQUEST_BODY_BYTES:
                    return self._reject(request, 413, "BAD_REQUEST", "Payload excede o limite permitido")

            content_type = (request.headers.get("content-type") or "").lower()
            if content_type:
                if not any(content_type.startswith(allowed) for allowed in SecurityConfig.ALLOWED_WRITE_CONTENT_TYPES):
                    return self._reject(request, 415, "BAD_REQUEST", "Content-Type não suportado para escrita")

        return await call_next(request)

    @staticmethod
    def _reject(request: Request, status: int, code: str, message: str) -> JSONResponse:
        request_id = getattr(request.state, "request_id", "unknown")
        response_obj = error_response(
            error_code=code,
            message=message,
            status_code=status,
            request_id=request_id,
        )
        return JSONResponse(status_code=status, content=response_obj.model_dump(mode="json"))


class InjectionProtectionMiddleware(BaseHTTPMiddleware):
    """
    Detects likely SQL/XSS injection payloads in write requests.
    """

    WRITE_METHODS = {"POST", "PUT", "PATCH", "DELETE"}

    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        if request.method.upper() not in self.WRITE_METHODS:
            return await call_next(request)

        path = request.url.path or ""
        if any(path.startswith(prefix) for prefix in SecurityConfig.INJECTION_SCAN_EXCLUDED_PATHS):
            return await call_next(request)

        content_type = (request.headers.get("content-type") or "").lower()
        if not any(content_type.startswith(allowed) for allowed in SecurityConfig.INJECTION_SCAN_CONTENT_TYPES):
            return await call_next(request)

        body = await request.body()
        if not body:
            return await call_next(request)

        raw_text = body.decode("utf-8", errors="ignore")
        decoded_text = unquote_plus(raw_text)

        if self._contains_suspicious_pattern(decoded_text):
            return self._reject(request, "Entrada suspeita detectada")

        if content_type.startswith("application/json"):
            try:
                parsed = json.loads(raw_text)
            except json.JSONDecodeError:
                return self._reject(request, "JSON inválido")

            if self._contains_suspicious_json(parsed):
                return self._reject(request, "Entrada suspeita detectada")

        return await call_next(request)

    @staticmethod
    def _contains_suspicious_pattern(text: str) -> bool:
        for pattern in SecurityConfig.SUSPICIOUS_INPUT_PATTERNS:
            if re.search(pattern, text):
                return True
        return False

    @classmethod
    def _contains_suspicious_json(cls, value) -> bool:
        if isinstance(value, dict):
            for key, item in value.items():
                if isinstance(key, str) and cls._contains_suspicious_pattern(unquote_plus(key)):
                    return True
                if cls._contains_suspicious_json(item):
                    return True
            return False

        if isinstance(value, list):
            return any(cls._contains_suspicious_json(item) for item in value)

        if isinstance(value, str):
            return cls._contains_suspicious_pattern(unquote_plus(value))

        return False

    @staticmethod
    def _reject(request: Request, message: str) -> JSONResponse:
        request_id = getattr(request.state, "request_id", "unknown")
        response_obj = error_response(
            error_code="BAD_REQUEST",
            message=message,
            status_code=400,
            request_id=request_id,
        )
        return JSONResponse(status_code=400, content=response_obj.model_dump(mode="json"))


class RateLimitMiddleware(BaseHTTPMiddleware):
    """
    Middleware that adds rate limit headers to all responses.
    Implements per-user rate limiting based on JWT token.
    
    For now, returns mock data. Integrate with actual rate limit service later.
    """
    
    # Mock rate limit store: {user_id: {limit, remaining, reset_time}}
    # In production, use Redis or similar
    _limits: dict = {}
    
    # Only write operations consume quota.
    COUNTED_METHODS = {"POST", "PUT", "PATCH", "DELETE"}

    # Configuration
    REQUESTS_PER_DAY = 100
    
    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        should_count = request.method.upper() in self.COUNTED_METHODS

        # Extract user ID from token (if present)
        auth_header = request.headers.get("authorization", "")
        user_id = self._extract_user_from_token(auth_header)

        # Get or initialize rate limit for this user
        if user_id not in self._limits:
            self._limits[user_id] = {
                "limit": self.REQUESTS_PER_DAY,
                "remaining": self.REQUESTS_PER_DAY,
                "reset": self._get_next_reset_time(),
            }

        limit_info = self._limits[user_id]

        # Reset if time has passed
        now = int(time.time())
        if now >= limit_info["reset"]:
            limit_info["remaining"] = self.REQUESTS_PER_DAY
            limit_info["reset"] = self._get_next_reset_time()

        if should_count and limit_info["remaining"] <= 0:
            request_id = getattr(request.state, "request_id", "unknown")
            response_obj = error_response(
                error_code="GENERATION_LIMIT_EXCEEDED",
                message="Limite de requisições excedido. Tente novamente mais tarde.",
                status_code=429,
                request_id=request_id,
            )
            response = JSONResponse(status_code=429, content=response_obj.model_dump(mode="json"))
            response.headers["x-ratelimit-limit"] = str(limit_info["limit"])
            response.headers["x-ratelimit-remaining"] = "0"
            response.headers["x-ratelimit-reset"] = str(limit_info["reset"])
            return response

        # Decrement remaining count only for write requests.
        if should_count:
            limit_info["remaining"] = max(0, limit_info["remaining"] - 1)

        # Call next middleware/handler
        response = await call_next(request)

        # Add rate limit headers
        response.headers["x-ratelimit-limit"] = str(limit_info["limit"])
        response.headers["x-ratelimit-remaining"] = str(limit_info["remaining"])
        response.headers["x-ratelimit-reset"] = str(limit_info["reset"])

        return response
    
    @staticmethod
    def _extract_user_from_token(auth_header: str) -> str:
        """Extract user ID from JWT token. Returns anonymous if not present."""
        return extract_user_id_from_auth_header(auth_header) or "anonymous"
    
    @staticmethod
    def _get_next_reset_time() -> int:
        """Get Unix timestamp for next midnight UTC"""
        now = datetime.utcnow()
        next_midnight = (now + timedelta(days=1)).replace(hour=0, minute=0, second=0, microsecond=0)
        return int(next_midnight.timestamp())


class SecurityHeadersMiddleware:
    """
    Middleware that adds security headers to all responses.
    Includes: HSTS, X-Frame-Options, X-Content-Type-Options, CSP, etc.

    Implemented as ASGI middleware (not BaseHTTPMiddleware) to avoid Starlette's
    "RuntimeError: No response returned." masking the original exception when
    downstream handlers raise errors.
    """

    def __init__(self, app: ASGIApp):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope.get("type") != "http":
            await self.app(scope, receive, send)
            return

        path = scope.get("path") or ""
        skip_csp = path.startswith("/docs") or path.startswith("/redoc") or path == "/openapi.json"

        headers_to_apply: list[tuple[bytes, bytes]] = []
        for header_name, header_value in SecurityConfig.SECURITY_HEADERS.items():
            if skip_csp and header_name.lower() == "content-security-policy":
                continue
            headers_to_apply.append((header_name.encode("latin-1"), header_value.encode("latin-1")))

        async def send_wrapper(message):
            if message.get("type") == "http.response.start":
                raw_headers = list(message.get("headers") or [])
                existing_keys = {k.lower() for k, _v in raw_headers}
                for key, value in headers_to_apply:
                    if key.lower() in existing_keys:
                        raw_headers = [(k, v) for (k, v) in raw_headers if k.lower() != key.lower()]
                    raw_headers.append((key, value))
                message["headers"] = raw_headers
            await send(message)

        await self.app(scope, receive, send_wrapper)
