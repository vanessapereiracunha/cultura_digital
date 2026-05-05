"""
Integration tests for null safety in repositories
"""

import pytest
from unittest.mock import MagicMock, patch

from app.api.modules.users.repository import get_user_by_id
from app.api.modules.usage.repository import get_global_config, get_assigned_disciplines_count
from app.domain.errors import NotFoundError


class TestUserRepositoryNullSafety:
    """Validates get_user_by_id raises on not found (no silent None)"""

    def test_get_user_by_id_raises_when_not_found(self):
        """Should raise NotFoundError when user not found, never return None"""
        with patch("app.api.modules.users.repository.supabase") as mock_supabase:
            # Simulate empty query result
            mock_response = MagicMock()
            mock_response.data = []
            mock_supabase.table().select().eq().limit().execute.return_value = mock_response

            with pytest.raises(NotFoundError) as exc_info:
                get_user_by_id("nonexistent-id")

            assert "não encontrado" in str(exc_info.value).lower()

    def test_get_user_by_id_raises_when_response_has_no_data(self):
        """Should raise error when Supabase response is malformed"""
        with patch("app.api.modules.users.repository.supabase") as mock_supabase:
            # Simulate response without data attribute
            mock_response = MagicMock()
            del mock_response.data
            mock_supabase.table().select().eq().limit().execute.return_value = {}

            with pytest.raises(Exception):  # NullSafetyError or similar
                get_user_by_id("some-id")


class TestUsageRepositoryNullSafety:
    """Validates usage repository raises on missing data"""

    def test_get_assigned_disciplines_count_raises_when_no_count(self):
        """Should raise error when response doesn't have count, never return 0 silently"""
        with patch("app.api.modules.usage.repository.supabase") as mock_supabase:
            # Simulate response without count
            mock_response = MagicMock(spec=[])  # No count attribute
            del mock_response.count
            mock_supabase.table().select().eq().limit().execute.return_value = mock_response

            with pytest.raises(Exception):
                get_assigned_disciplines_count("user-id")

    def test_get_global_config_strict_raises_when_not_found(self):
        """Should raise error when config not found in strict mode"""
        with patch("app.api.modules.usage.repository.supabase") as mock_supabase:
            # Simulate empty config
            mock_response = MagicMock()
            mock_response.data = []
            mock_supabase.table().select().eq().order().limit().execute.return_value = mock_response

            with pytest.raises(Exception):  # BadRequestError
                get_global_config(strict=True)

    def test_get_global_config_non_strict_returns_defaults(self):
        """Should return defaults when config not found in non-strict mode"""
        with patch("app.api.modules.usage.repository.supabase") as mock_supabase, \
             patch("app.api.modules.usage.repository.extract_response_error", return_value=None):
            # Simulate empty config
            mock_response = MagicMock()
            mock_response.data = []
            mock_supabase.table().select().eq().order().limit().execute.return_value = mock_response

            result = get_global_config(strict=False)

            assert result["globalQuantity"] == 0
            assert result["typeQuantities"] is None
