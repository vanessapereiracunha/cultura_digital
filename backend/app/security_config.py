"""
Security configuration for the API.
Handles CORS, security headers, rate limiting, and data sanitization.
"""

from __future__ import annotations

import os
import re
from typing import Optional


class SecurityConfig:
    """Centralized security configuration"""

    # CORS Configuration
    CORS_ORIGINS = os.getenv(
        "CORS_ORIGINS",
        "http://localhost:3000,http://127.0.0.1:3000,http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://127.0.0.1:4173",
    ).split(",")
    CORS_ALLOW_CREDENTIALS = os.getenv("CORS_ALLOW_CREDENTIALS", "true").lower() == "true"
    CORS_ALLOW_METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]
    CORS_ALLOW_HEADERS = [
        "Content-Type",
        "Authorization",
        "x-request-id",
        "x-api-key",
    ]
    CORS_EXPOSE_HEADERS = ["x-request-id", "x-ratelimit-limit", "x-ratelimit-remaining", "x-ratelimit-reset"]

    # Security Headers
    SECURITY_HEADERS = {
        "X-Content-Type-Options": "nosniff",  # Prevent MIME sniffing
        "X-Frame-Options": "DENY",  # Prevent clickjacking
        "X-XSS-Protection": "1; mode=block",  # XSS protection
        "Strict-Transport-Security": "max-age=31536000; includeSubDomains; preload",  # HSTS
        "Content-Security-Policy": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'",
        "Permissions-Policy": "geolocation=(), microphone=(), camera=()",
        "Referrer-Policy": "strict-origin-when-cross-origin",
    }

    # Rate Limiting
    REQUESTS_PER_DAY = int(os.getenv("RATE_LIMIT_REQUESTS_PER_DAY", "100"))
    REQUESTS_PER_HOUR = int(os.getenv("RATE_LIMIT_REQUESTS_PER_HOUR", "1000"))
    REQUESTS_PER_MINUTE = int(os.getenv("RATE_LIMIT_REQUESTS_PER_MINUTE", "60"))

    # Request hardening
    MAX_REQUEST_BODY_BYTES = int(os.getenv("MAX_REQUEST_BODY_BYTES", str(1024 * 1024)))  # 1 MiB
    ALLOWED_WRITE_CONTENT_TYPES = (
        "application/json",
        "application/x-www-form-urlencoded",
        "multipart/form-data",
    )
    INJECTION_SCAN_CONTENT_TYPES = (
        "application/json",
        "application/x-www-form-urlencoded",
        "text/plain",
    )
    INJECTION_SCAN_EXCLUDED_PATHS = {
        "/api/files/data",
        "/api/files/output",
    }
    SUSPICIOUS_INPUT_PATTERNS = (
        r"(?i)\bunion\b\s+\bselect\b",
        r"(?i)\bdrop\b\s+\btable\b",
        r"(?i)\bdelete\b\s+\bfrom\b",
        r"(?i)\bupdate\b\s+\S+\s+\bset\b",
        r"(?i)\binsert\b\s+\binto\b",
        r"(?i)'\s*or\s*'1'='1",
        r'(?i)"\s*or\s*"1"="1',
        r"(?i)<\s*script\b",
        r"(?i)javascript:\s*",
        r"(?i)onerror\s*=",
        r"(?i)onload\s*=",
        r"(?i)<\s*iframe\b",
    )

    # Password Policy (for validation)
    MIN_PASSWORD_LENGTH = int(os.getenv("MIN_PASSWORD_LENGTH", "12"))
    REQUIRE_UPPERCASE = True
    REQUIRE_LOWERCASE = True
    REQUIRE_DIGITS = True
    REQUIRE_SPECIAL_CHARS = True

    # Session & JWT
    JWT_EXPIRY_HOURS = int(os.getenv("JWT_EXPIRY_HOURS", "1"))
    REFRESH_TOKEN_MAX_AGE_HOURS = int(os.getenv("REFRESH_TOKEN_MAX_AGE_HOURS", "7"))  # 7 days
    SESSION_TIMEOUT_MINUTES = int(os.getenv("SESSION_TIMEOUT_MINUTES", "30"))

    # Data Sanitization
    SANITIZE_PASSWORDS = True
    SANITIZE_EMAILS = False  # False=keep emails, True=redact to ***
    SANITIZE_PHONE_NUMBERS = False
    LOG_EXCLUDED_PATHS = {"/health", "/docs", "/openapi.json", "/schema"}
    LOG_SENSITIVE_FIELDS = {"password", "secret", "token", "key", "credential"}

    # Admin Role
    ADMIN_ROLE = os.getenv("ADMIN_ROLE", "ipaags")
    PROTECTED_ADMIN_ENDPOINTS = [
        "/api/v1/users",
        "/api/v1/usage",
        "/api/v1/metrics",
        "/api/v1/audit",
    ]

    @classmethod
    def validate_cors_origins(cls) -> list[str]:
        """Validate and clean CORS origins"""
        origins = []
        for origin in cls.CORS_ORIGINS:
            origin = origin.strip()
            if origin and origin != "*":  # Never allow * in production
                origins.append(origin)
        if not origins:
            raise ValueError("No valid CORS origins configured. Set CORS_ORIGINS env var.")
        return origins

    @classmethod
    def is_prod(cls) -> bool:
        """Check if running in production"""
        return os.getenv("ENVIRONMENT", "dev").lower() in ("prod", "production")

    @classmethod
    def validate_password(cls, password: str) -> tuple[bool, str]:
        """
        Validate password against policy.
        Returns: (is_valid, error_message)
        """
        if len(password) < cls.MIN_PASSWORD_LENGTH:
            return False, f"Password must be at least {cls.MIN_PASSWORD_LENGTH} characters long"

        if cls.REQUIRE_UPPERCASE and not re.search(r"[A-Z]", password):
            return False, "Password must contain at least one uppercase letter"

        if cls.REQUIRE_LOWERCASE and not re.search(r"[a-z]", password):
            return False, "Password must contain at least one lowercase letter"

        if cls.REQUIRE_DIGITS and not re.search(r"\d", password):
            return False, "Password must contain at least one digit"

        if cls.REQUIRE_SPECIAL_CHARS and not re.search(r"[!@#$%^&*()_+\-=\[\]{};:'\",.<>?/\\|`~]", password):
            return False, "Password must contain at least one special character"

        return True, ""

    @classmethod
    def sanitize_field(cls, value: Optional[str], field_name: str) -> Optional[str]:
        """Sanitize sensitive fields for logging/output"""
        if not value:
            return value

        field_lower = field_name.lower()

        # Sanitize passwords
        if "password" in field_lower and cls.SANITIZE_PASSWORDS:
            return "***REDACTED***"

        # Sanitize emails (optional)
        if "email" in field_lower and cls.SANITIZE_EMAILS:
            parts = value.split("@")
            if len(parts) == 2:
                return f"{parts[0][:2]}***@{parts[1]}"

        # Sanitize phone numbers (optional)
        if "phone" in field_lower and cls.SANITIZE_PHONE_NUMBERS:
            return f"***-{value[-4:]}" if len(value) >= 4 else "***REDACTED***"

        # Sanitize tokens/secrets
        if any(x in field_lower for x in ["token", "secret", "key", "credential"]):
            prefix = value[:6] if len(value) > 6 else ""
            return f"{prefix}***REDACTED***"

        return value


# Validate configuration on startup
try:
    SecurityConfig.validate_cors_origins()
except ValueError as e:
    print(f"Security Config Warning: {e}")
