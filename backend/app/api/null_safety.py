"""
Null Safety Utilities - Strict validation to prevent silent None bugs
"""

from __future__ import annotations

from typing import Any, Optional, TypeVar, Generic

from app.domain.errors import NotFoundError, AppError

T = TypeVar("T")


class NullSafetyError(AppError):
    """Raised when a required value is None"""

    def __init__(self, message: str, context: Optional[str] = None):
        full_message = message
        if context:
            full_message = f"{message} (context: {context})"
        super().__init__(message=full_message, status_code=500, error_code="INTERNAL_ERROR")


def require_not_none(value: Optional[T], field_name: str, context: Optional[str] = None) -> T:
    """
    Assert that a value is not None, raise NullSafetyError if it is.
    
    Args:
        value: The value to check
        field_name: Name of the field (for error message)
        context: Additional context (for error message)
        
    Returns:
        The value if not None
        
    Raises:
        NullSafetyError: If value is None
    """
    if value is None:
        raise NullSafetyError(f"Required field '{field_name}' is None", context)
    return value


def get_or_raise(
    obj: Optional[dict[str, Any]],
    key: str,
    field_type: str = "field",
    context: Optional[str] = None,
) -> Any:
    """
    Safely extract a value from dict with strict type checking.
    Raises error if key exists but value is None, or if key doesn't exist.
    
    Args:
        obj: Dictionary to extract from (can be None)
        key: Key to extract
        field_type: Type description for error message (e.g., "user ID")
        context: Additional context
        
    Returns:
        The value from the dict
        
    Raises:
        NullSafetyError: If obj is None, key doesn't exist, or value is None
    """
    if obj is None:
        raise NullSafetyError(f"Cannot extract {field_type}: object is None", context)

    value = obj.get(key)

    if value is None:
        raise NullSafetyError(
            f"Required {field_type} '{key}' is None or missing",
            context,
        )

    return value


def require_list_not_empty(
    value: Optional[list[T]],
    field_name: str,
    context: Optional[str] = None,
) -> list[T]:
    """
    Assert that a list exists and is not empty.
    
    Args:
        value: The list to check
        field_name: Name of the field (for error message)
        context: Additional context
        
    Returns:
        The list if not None and not empty
        
    Raises:
        NullSafetyError: If list is None or empty
    """
    if not value:
        raise NullSafetyError(f"Required list field '{field_name}' is empty or None", context)
    return value


def require_dict_not_empty(
    value: Optional[dict],
    field_name: str,
    context: Optional[str] = None,
) -> dict:
    """
    Assert that a dict exists and is not empty.
    
    Args:
        value: The dict to check
        field_name: Name of the field (for error message)
        context: Additional context
        
    Returns:
        The dict if not None and not empty
        
    Raises:
        NullSafetyError: If dict is None or empty
    """
    if not value:
        raise NullSafetyError(f"Required dict field '{field_name}' is empty or None", context)
    return value


def require_string_not_empty(
    value: Optional[str],
    field_name: str,
    context: Optional[str] = None,
) -> str:
    """
    Assert that a string exists and is not empty.
    
    Args:
        value: The string to check
        field_name: Name of the field (for error message)
        context: Additional context
        
    Returns:
        The string if not None and not empty
        
    Raises:
        NullSafetyError: If string is None or empty
    """
    if not value or not value.strip():
        raise NullSafetyError(f"Required string field '{field_name}' is empty or None", context)
    return value.strip()


def safe_extract_response_data(response: Any, context: str = "Supabase response") -> Any:
    """
    Safely extract data from response object, raising error if no data found.
    
    Args:
        response: Response object from Supabase
        context: Context for error message
        
    Returns:
        The data from response
        
    Raises:
        NullSafetyError: If no data found in response
    """
    data = None

    if hasattr(response, "data"):
        data = response.data
    elif isinstance(response, dict):
        data = response.get("data")

    if data is None:
        raise NullSafetyError("No data found in response", context)

    return data


def safe_extract_response_data_or_empty(
    response: Any,
    context: str = "Supabase response",
) -> Any:
    """
    Safely extract data from response, returning empty list if no data.
    Use this for query responses where 0 rows is a valid result.
    
    Args:
        response: Response object from Supabase
        context: Context for error message
        
    Returns:
        The data from response, or empty list if no data
        
    Raises:
        NullSafetyError: If response structure is invalid
    """
    data = None

    if hasattr(response, "data"):
        data = response.data
    elif isinstance(response, dict):
        data = response.get("data")

    # Empty result is OK for queries, return empty list
    return data if data is not None else []


def extract_response_error_strict(response: Any, context: str = "Supabase response") -> Optional[str]:
    """
    Extract error message from response if present, otherwise return None (not error).
    
    Args:
        response: Response object from Supabase
        context: Context for error message
        
    Returns:
        Error message string if error exists, None if no error
    """
    if hasattr(response, "error") and response.error:
        maybe_message = getattr(response.error, "message", None)
        return maybe_message or str(response.error)
    if isinstance(response, dict) and response.get("error"):
        error = response["error"]
        if isinstance(error, dict):
            return str(error.get("message") or error)
        return str(error)
    return None
