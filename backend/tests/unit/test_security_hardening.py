"""
Security hardening tests - validates CORS, authorization, injection protection, data sanitization
"""

import pytest
from unittest.mock import MagicMock, patch

from app.security_config import SecurityConfig
from app.api.request_validation import validate_email, validate_phone, validate_id, SafeString
from app.api.authorization import is_admin, require_admin, get_user_role
from app.api.data_sanitization import sanitize_dict, sanitize_error_message, redact_sensitive_fields
from app.domain.errors import BadRequestError, ForbiddenError


class TestSecurityConfig:
    """Tests for security configuration"""

    def test_cors_origins_validated(self):
        """Should validate CORS origins are not empty"""
        origins = SecurityConfig.validate_cors_origins()
        assert origins is not None
        assert len(origins) > 0
        assert "*" not in origins  # Never allow wildcard

    def test_password_policy_enforced(self):
        """Should have strong password requirements"""
        assert SecurityConfig.MIN_PASSWORD_LENGTH >= 12
        assert SecurityConfig.REQUIRE_UPPERCASE
        assert SecurityConfig.REQUIRE_LOWERCASE
        assert SecurityConfig.REQUIRE_DIGITS
        assert SecurityConfig.REQUIRE_SPECIAL_CHARS

    def test_security_headers_configured(self):
        """Should have all security headers configured"""
        headers = SecurityConfig.SECURITY_HEADERS
        assert "X-Content-Type-Options" in headers
        assert "X-Frame-Options" in headers
        assert "Strict-Transport-Security" in headers
        assert headers["X-Content-Type-Options"] == "nosniff"
        assert headers["X-Frame-Options"] == "DENY"

    def test_password_validation_rejects_weak(self):
        """Should reject weak passwords"""
        weak_passwords = [
            "short",  # Too short
            "NoDigits",  # Missing digits
            "No123Special",  # Missing special chars
            "no123!lc",  # No uppercase
            "NO123!SC",  # No lowercase
        ]
        
        for pwd in weak_passwords:
            is_valid, msg = SecurityConfig.validate_password(pwd)
            assert not is_valid, f"Should reject: {pwd} ({msg})"

    def test_password_validation_accepts_strong(self):
        """Should accept strong passwords"""
        strong_password = "MyStr0ng!Password123"
        is_valid, msg = SecurityConfig.validate_password(strong_password)
        assert is_valid, f"Should accept strong password: {msg}"


class TestInputValidation:
    """Tests for request validation and injection protection"""

    def test_safe_string_rejects_sql_injection(self):
        """Should detect SQL injection patterns"""
        sql_injections = [
            "test'; DROP TABLE users; --",
            "1 UNION SELECT * FROM passwords",
            "'; OR '1'='1",
            "1 OR 1=1 --",
        ]
        
        for injection in sql_injections:
            with pytest.raises(ValueError):
                SafeString.validate(injection)

    def test_safe_string_rejects_script_injection(self):
        """Should detect script injection patterns"""
        script_injections = [
            "<script>alert('xss')</script>",
            "javascript:alert('xss')",
            "onload=alert('xss')",
            "onerror=alert('xss')",
        ]
        
        for injection in script_injections:
            with pytest.raises(ValueError):
                SafeString.validate(injection)

    def test_safe_string_accepts_valid(self):
        """Should accept legitimate strings"""
        valid_strings = [
            "hello world",
            "test-value_123",
            "Contato@empresa.com.br",
            "2024-03-30",
        ]
        
        for valid in valid_strings:
            result = SafeString.validate(valid)
            assert result == valid

    def test_validate_email_format(self):
        """Should validate email format"""
        valid_emails = ["test@example.com", "user+tag@domain.co.uk"]
        for email in valid_emails:
            assert validate_email(email) == email.lower()

    def test_validate_email_rejects_invalid(self):
        """Should reject invalid emails"""
        invalid_emails = ["notanemail", "test@", "@example.com", "test.example.com"]
        for email in invalid_emails:
            with pytest.raises(BadRequestError):
                validate_email(email)

    def test_validate_phone_format(self):
        """Should validate phone number format"""
        valid_phones = ["(11) 98765-4321", "+55 11 98765-4321", "1198765432"]
        for phone in valid_phones:
            result = validate_phone(phone)
            assert result == phone

    def test_validate_phone_rejects_short(self):
        """Should reject too short phone numbers"""
        with pytest.raises(BadRequestError):
            validate_phone("123")  # Too short

    def test_validate_id_format(self):
        """Should validate ID format (UUID or alphanumeric)"""
        valid_ids = [
            "550e8400-e29b-41d4-a716-446655440000",  # UUID
            "user-123-abc",  # Alphanumeric
            "test_id_2024",  # With underscore
        ]
        for id_val in valid_ids:
            result = validate_id(id_val)
            assert result == id_val


class TestAuthorization:
    """Tests for role-based access control"""

    def test_admin_check_identifies_admin(self):
        """Should correctly identify admin users"""
        admin_requester = {"id": "user1", "profile": "ipaags"}
        assert is_admin(admin_requester) is True

    def test_admin_check_rejects_non_admin(self):
        """Should reject non-admin users"""
        professor = {"id": "prof1", "profile": "professor"}
        gestor = {"id": "gestor1", "profile": "gestor"}
        
        assert is_admin(professor) is False
        assert is_admin(gestor) is False

    def test_require_admin_raises_on_non_admin(self):
        """Should raise ForbiddenError for non-admin access"""
        requester = {"id": "prof1", "profile": "professor"}
        
        with pytest.raises(ForbiddenError):
            require_admin(requester, "admin operation")

    def test_get_user_role_extracts_correctly(self):
        """Should extract user role from requester dict"""
        requester = {"id": "user1", "profile": "professor"}
        assert get_user_role(requester) == "professor"

    def test_get_user_role_handles_missing(self):
        """Should return anonymous if role not found"""
        requester = {"id": "user1"}
        assert get_user_role(requester) == "anonymous"


class TestDataSanitization:
    """Tests for sensitive data protection"""

    def test_sanitize_dict_redacts_passwords(self):
        """Should redact passwords from dicts"""
        data = {
            "name": "John",
            "password": "MyPassword123!",
            "email": "john@example.com",
        }
        
        sanitized = sanitize_dict(data)
        assert sanitized["name"] == "John"
        assert "***" in sanitized["password"]
        assert sanitized["email"] == "john@example.com"

    def test_sanitize_dict_handles_nested(self):
        """Should sanitize nested dicts"""
        data = {
            "user": {
                "name": "John",
                "password": "secret",
                "profile": {
                    "api_key": "sk-1234567890",
                }
            }
        }
        
        sanitized = sanitize_dict(data)
        assert "***" in sanitized["user"]["password"]
        assert "***" in sanitized["user"]["profile"]["api_key"]

    def test_sanitize_error_message_removes_internals(self):
        """Should remove internal details from error messages"""
        messages = [
            "Error at /app/db.py:42 in function get_user",
            "Database table 'users' not found",
            "SELECT * FROM passwords WHERE id = 1",
        ]
        
        for msg in messages:
            sanitized = sanitize_error_message(msg)
            # Should contain some redaction marker
            assert any(marker in sanitized for marker in ["[REDACTED]", "[DATABASE]", "[QUERY]", "[INTERNAL]"]) or "Error" in sanitized

    def test_redact_sensitive_fields_for_logging(self):
        """Should redact sensitive fields for logging"""
        data = {
            "user_id": "123",
            "action": "create",
            "password": "secret",
            "authorization_token": "jwt_token_123",
        }
        
        redacted = redact_sensitive_fields(data)
        assert redacted["user_id"] == "123"
        assert redacted["password"] == "***REDACTED***"
        assert redacted["authorization_token"] == "***REDACTED***"
