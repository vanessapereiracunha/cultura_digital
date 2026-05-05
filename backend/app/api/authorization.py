"""
Authorization utilities for role-based access control (RBAC) and admin protection.
"""

from __future__ import annotations

from typing import Optional
from functools import wraps

from fastapi import Request
from app.domain.errors import ForbiddenError, UnauthorizedError
from app.security_config import SecurityConfig


def get_user_role(requester: dict) -> str:
    """Extract user role from requester context"""
    return requester.get("profile") or requester.get("role", "anonymous")


def is_admin(requester: dict) -> bool:
    """Check if user has admin role"""
    role = get_user_role(requester)
    return role == SecurityConfig.ADMIN_ROLE


def require_admin(requester: dict, resource: str = "this resource") -> None:
    """
    Require that user has admin role.
    
    Args:
        requester: User context dict
        resource: Resource description for error message
        
    Raises:
        ForbiddenError: If user is not admin
    """
    if not is_admin(requester):
        raise ForbiddenError(f"Admin role required to access {resource}")


def require_role(requester: dict, required_role: str, resource: str = "this resource") -> None:
    """
    Require that user has specific role.
    
    Args:
        requester: User context dict
        required_role: Required role (e.g., "professor", "gestor", "ipaags")
        resource: Resource description for error message
        
    Raises:
        ForbiddenError: If user doesn't have required role
    """
    role = get_user_role(requester)
    if role != required_role:
        raise ForbiddenError(f"Role '{required_role}' required to access {resource}. Your role: {role}")


def require_roles(requester: dict, allowed_roles: list[str], resource: str = "this resource") -> None:
    """
    Require that user has one of the allowed roles.
    
    Args:
        requester: User context dict
        allowed_roles: List of allowed roles
        resource: Resource description for error message
        
    Raises:
        ForbiddenError: If user's role not in allowed list
    """
    role = get_user_role(requester)
    if role not in allowed_roles:
        raise ForbiddenError(
            f"Access denied. Allowed roles: {', '.join(allowed_roles)}. Your role: {role}"
        )


def check_admin_operation(requester: dict, operation: str = "admin operation") -> None:
    """
    Check before performing potentially dangerous admin operations.
    Logs warning and requires admin role.
    
    Args:
        requester: User context
        operation: Operation description for logging
        
    Raises:
        ForbiddenError: If not admin
    """
    role = get_user_role(requester)
    
    # Log the admin operation attempt
    import logging
    logger = logging.getLogger(__name__)
    logger.warning(
        f"Attempted admin operation: {operation}",
        extra={
            "user_id": requester.get("id"),
            "role": role,
            "operation": operation,
        }
    )
    
    # Enforce admin role
    require_admin(requester, operation)


class RBACProtected:
    """Decorator to protect routes with RBAC"""
    
    def __init__(self, required_role: Optional[str] = None, allowed_roles: Optional[list[str]] = None):
        """
        Initialize RBAC protection.
        
        Args:
            required_role: Single required role
            allowed_roles: List of allowed roles
        """
        if required_role and allowed_roles:
            raise ValueError("Specify either required_role OR allowed_roles, not both")
        
        self.required_role = required_role
        self.allowed_roles = allowed_roles
    
    def __call__(self, func):
        @wraps(func)
        async def wrapper(*args, **kwargs):
            # Extract requester from kwargs (set by controller)
            requester = kwargs.get("requester")
            if not requester:
                # Try to find requester passed directly
                for arg in args:
                    if isinstance(arg, dict) and "profile" in arg:
                        requester = arg
                        break
            
            if not requester:
                raise UnauthorizedError("User context required")
            
            # Check authorization
            if self.required_role:
                require_role(requester, self.required_role, func.__name__)
            elif self.allowed_roles:
                require_roles(requester, self.allowed_roles, func.__name__)
            
            return await func(*args, **kwargs)
        
        return wrapper


def audit_sensitive_operation(operation: str, resource_id: Optional[str] = None):
    """
    Decorator to audit sensitive operations.
    Logs all admin/modification operations for security auditing.
    """
    def decorator(func):
        @wraps(func)
        async def wrapper(*args, **kwargs):
            import logging
            logger = logging.getLogger(__name__)
            
            # Try to extract requester
            requester = kwargs.get("requester")
            for arg in args:
                if isinstance(arg, dict) and "id" in arg:
                    requester = arg
                    break
            
            logger.info(
                f"Sensitive operation: {operation}",
                extra={
                    "user_id": requester.get("id") if requester else "unknown",
                    "role": get_user_role(requester) if requester else "unknown",
                    "resource_id": resource_id,
                    "operation": operation,
                }
            )
            
            return await func(*args, **kwargs)
        
        return wrapper
    
    return decorator
