"""
Data sanitization utilities to prevent exposure of sensitive information.
"""

from __future__ import annotations

from typing import Any, Dict, List, Optional
from app.security_config import SecurityConfig


def sanitize_dict(data: Dict[str, Any], excluded_fields: Optional[set[str]] = None) -> Dict[str, Any]:
    """
    Sanitize dict by redacting sensitive fields.
    
    Args:
        data: Dict to sanitize
        excluded_fields: Additional fields to exclude beyond configured ones
        
    Returns:
        Sanitized dict
    """
    if not data:
        return data
    
    excluded = SecurityConfig.LOG_SENSITIVE_FIELDS.copy()
    if excluded_fields:
        excluded.update(excluded_fields)
    
    sanitized = {}
    for key, value in data.items():
        if any(sensitive in key.lower() for sensitive in excluded):
            sanitized[key] = sanitize_field(str(value) if value else None, key)
        elif isinstance(value, dict):
            sanitized[key] = sanitize_dict(value, excluded_fields)
        elif isinstance(value, list):
            sanitized[key] = [
                sanitize_dict(item, excluded_fields) if isinstance(item, dict) else sanitize_field(str(item) if item else None, key)
                for item in value
            ]
        else:
            sanitized[key] = value
    
    return sanitized


def sanitize_field(value: Optional[str], field_name: str) -> Optional[str]:
    """
    Sanitize a single field value based on field name.
    Delegates to SecurityConfig.sanitize_field()
    """
    return SecurityConfig.sanitize_field(value, field_name)


def sanitize_error_message(message: str) -> str:
    """
    Sanitize error message to not expose internal details.
    
    Args:
        message: Original error message
        
    Returns:
        Sanitized message safe for client exposure
    """
    # List of patterns that suggest internal details
    patterns_to_mask = [
        (r"/.*?\.py:\d+", "[DATABASE]"),  # File paths and line numbers
        (r"(database|schema|table|column)[\s_]?\w+", "[DATABASE]"),  # Database schema names
        (r"(SELECT|INSERT|UPDATE|DELETE).*", "[QUERY]"),  # SQL queries
        (r"traceback|stacktrace", "[INTERNAL]"),  # Stack traces
        (r"(password|secret|token|key)[\s:=]+\S+", "[REDACTED]"),  # Credentials
    ]
    
    sanitized = message
    import re
    for pattern, replacement in patterns_to_mask:
        sanitized = re.sub(pattern, replacement, sanitized, flags=re.IGNORECASE)
    
    return sanitized


def sanitize_response(response: Dict[str, Any], exclude_paths: Optional[set[str]] = None) -> Dict[str, Any]:
    """
    Sanitize response dict before sending to client.
    
    Args:
        response: Response dict
        exclude_paths: Set of JSON paths to exclude from response
        
    Returns:
        Sanitized response
    """
    if "error" in response:
        response["error"]["message"] = sanitize_error_message(response["error"]["message"])
    
    # Sanitize data fields
    if "data" in response and isinstance(response["data"], dict):
        response["data"] = sanitize_dict(response["data"])
    elif "data" in response and isinstance(response["data"], list):
        response["data"] = [
            sanitize_dict(item) if isinstance(item, dict) else item
            for item in response["data"]
        ]
    
    return response


def is_sensitive_field(field_name: str) -> bool:
    """Check if field should be considered sensitive"""
    field_lower = field_name.lower()
    return any(sensitive in field_lower for sensitive in SecurityConfig.LOG_SENSITIVE_FIELDS)


def redact_sensitive_fields(data: Dict[str, Any]) -> Dict[str, Any]:
    """
    Create a copy of data with sensitive fields redacted.
    Used for logging.
    """
    redacted = {}
    for key, value in data.items():
        if is_sensitive_field(key):
            redacted[key] = "***REDACTED***"
        elif isinstance(value, dict):
            redacted[key] = redact_sensitive_fields(value)
        elif isinstance(value, list):
            redacted[key] = [
                redact_sensitive_fields(item) if isinstance(item, dict) else item
                for item in value
            ]
        else:
            redacted[key] = value
    return redacted
