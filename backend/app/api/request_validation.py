"""
Request validation utilities to prevent injection attacks and enforce data integrity.
"""

from __future__ import annotations

from typing import Any, Dict, Optional
import re
from pydantic import ValidationError, BaseModel, ConfigDict, field_validator

from app.domain.errors import BadRequestError


class SafeString(str):
    """String type that validates against common injection patterns"""

    @classmethod
    def __get_validators__(cls):
        yield cls.validate

    @classmethod
    def validate(cls, v):
        if not isinstance(v, str):
            raise ValueError("Must be a string")

        # Detect SQL injection patterns
        sql_patterns = [
            r"(\b(UNION|SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC)\b)",
            r"(--|;|/\*|\*/)",
            r"('|\")\s*(OR|AND)",
        ]

        v_upper = v.upper()
        for pattern in sql_patterns:
            if re.search(pattern, v_upper):
                raise ValueError(f"Suspicious pattern detected in input: {pattern}")

        # Detect script injection
        if re.search(r"(<script|javascript:|onerror=|onload=)", v, re.IGNORECASE):
            raise ValueError("Suspicious pattern detected in input: script/javascript")

        return v


def validate_email(email: str) -> str:
    """Validate email format"""
    pattern = r"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$"
    if not re.match(pattern, email):
        raise BadRequestError(f"Invalid email format: {email}")
    return email.lower()


def validate_phone(phone: str) -> str:
    """Validate phone number format"""
    # Remove non-digits for normalization
    digits_only = re.sub(r"\D", "", phone)
    
    # Check length (international: 7-15 digits)
    if not (7 <= len(digits_only) <= 15):
        raise BadRequestError(f"Invalid phone number format: {phone}")
    
    return phone


def validate_id(id_value: str, id_type: str = "ID") -> str:
    """Validate UUID or alphanumeric ID format"""
    # UUID v4 pattern
    uuid_pattern = r"^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$"
    # Basic alphanumeric pattern (for test IDs)
    alphanumeric_pattern = r"^[a-zA-Z0-9_-]{1,128}$"
    
    if not (re.match(uuid_pattern, id_value, re.IGNORECASE) or re.match(alphanumeric_pattern, id_value)):
        raise BadRequestError(f"Invalid {id_type} format: {id_value}")
    
    return id_value


def validate_json_payload(payload: Dict[str, Any], allowed_fields: Optional[set[str]] = None) -> Dict[str, Any]:
    """
    Validate JSON payload for common injection attacks.
    
    Args:
        payload: The JSON payload to validate
        allowed_fields: Set of allowed field names (whitelist). If None, allows all.
        
    Returns:
        Validated payload
        
    Raises:
        BadRequestError: If validation fails
    """
    if not isinstance(payload, dict):
        raise BadRequestError("Payload must be a JSON object")

    # Check field names if whitelist provided
    if allowed_fields:
        invalid_fields = set(payload.keys()) - allowed_fields
        if invalid_fields:
            raise BadRequestError(f"Invalid fields: {', '.join(invalid_fields)}")

    # Validate string values against injection patterns
    for key, value in payload.items():
        if isinstance(value, str):
            try:
                SafeString.validate(value)
            except ValueError as e:
                raise BadRequestError(f"Invalid value for field '{key}': {str(e)}")

    return payload


def validate_pagination(page: int, page_size: int, max_page_size: int = 100) -> tuple[int, int]:
    """
    Validate pagination parameters.
    
    Args:
        page: Page number (1-indexed)
        page_size: Items per page
        max_page_size: Maximum allowed page size
        
    Returns:
        (page, page_size) tuple
        
    Raises:
        BadRequestError: If validation fails
    """
    if page < 1:
        raise BadRequestError("Page must be >= 1")
    
    if page_size < 1:
        raise BadRequestError("Page size must be >= 1")
    
    if page_size > max_page_size:
        raise BadRequestError(f"Page size cannot exceed {max_page_size}")
    
    return page, page_size


class BaseSecureModel(BaseModel):
    """Base model with additional security validations"""

    model_config = ConfigDict(
        extra="forbid",  # Don't allow extra fields
        use_enum_values=True,  # Use enum values, not names
    )

    @field_validator("*", mode="before")
    @classmethod
    def validate_strings(cls, v):
        """Validate all string fields"""
        if isinstance(v, str):
            try:
                SafeString.validate(v)
            except ValueError as e:
                raise ValueError(f"Invalid input value: {str(e)}")
        return v
