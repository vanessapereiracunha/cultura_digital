"""
Tests for null_safety module - validates strict null checking
"""

import pytest
from app.api.null_safety import (
    require_not_none,
    get_or_raise,
    require_list_not_empty,
    require_dict_not_empty,
    require_string_not_empty,
    NullSafetyError,
    safe_extract_response_data_or_empty,
)


def test_require_not_none_with_value():
    """Should return value when not None"""
    result = require_not_none("test_value", "test_field")
    assert result == "test_value"


def test_require_not_none_with_none_raises():
    """Should raise NullSafetyError when value is None"""
    with pytest.raises(NullSafetyError) as exc_info:
        require_not_none(None, "missing_field", "get_user_by_id")
    
    assert "missing_field" in str(exc_info.value)
    assert "get_user_by_id" in str(exc_info.value)


def test_get_or_raise_with_valid_key():
    """Should return value from dict when key exists and not None"""
    obj = {"user_id": "123", "name": "John"}
    result = get_or_raise(obj, "user_id", "user ID")
    assert result == "123"


def test_get_or_raise_missing_key_raises():
    """Should raise NullSafetyError when key doesn't exist"""
    obj = {"name": "John"}
    with pytest.raises(NullSafetyError) as exc_info:
        get_or_raise(obj, "user_id", "user ID", "test_context")
    
    assert "user_id" in str(exc_info.value)
    assert "test_context" in str(exc_info.value)


def test_get_or_raise_none_value_raises():
    """Should raise NullSafetyError when value exists but is None"""
    obj = {"user_id": None}
    with pytest.raises(NullSafetyError) as exc_info:
        get_or_raise(obj, "user_id", "user ID")
    
    assert "user_id" in str(exc_info.value)


def test_get_or_raise_none_object_raises():
    """Should raise NullSafetyError when object itself is None"""
    with pytest.raises(NullSafetyError) as exc_info:
        get_or_raise(None, "user_id", "user ID")
    
    assert "object is None" in str(exc_info.value)


def test_require_list_not_empty_with_items():
    """Should return list when not empty"""
    items = [1, 2, 3]
    result = require_list_not_empty(items, "items")
    assert result == items


def test_require_list_not_empty_empty_raises():
    """Should raise NullSafetyError when list is empty"""
    with pytest.raises(NullSafetyError):
        require_list_not_empty([], "items")


def test_require_list_not_empty_none_raises():
    """Should raise NullSafetyError when list is None"""
    with pytest.raises(NullSafetyError):
        require_list_not_empty(None, "items")


def test_require_dict_not_empty_with_data():
    """Should return dict when not empty"""
    data = {"key": "value"}
    result = require_dict_not_empty(data, "config")
    assert result == data


def test_require_dict_not_empty_empty_raises():
    """Should raise NullSafetyError when dict is empty"""
    with pytest.raises(NullSafetyError):
        require_dict_not_empty({}, "config")


def test_require_string_not_empty_with_value():
    """Should return string when not empty"""
    result = require_string_not_empty("  hello  ", "greeting")
    assert result == "hello"  # should strip


def test_require_string_not_empty_empty_raises():
    """Should raise NullSafetyError when string is empty"""
    with pytest.raises(NullSafetyError):
        require_string_not_empty("", "greeting")


def test_require_string_not_empty_none_raises():
    """Should raise NullSafetyError when string is None"""
    with pytest.raises(NullSafetyError):
        require_string_not_empty(None, "greeting")


def test_safe_extract_response_data_or_empty_with_data():
    """Should return data when present"""
    response = {"data": [{"id": 1}]}
    result = safe_extract_response_data_or_empty(response)
    assert result == [{"id": 1}]


def test_safe_extract_response_data_or_empty_no_data_returns_list():
    """Should return empty list when no data (valid for zero-result queries)"""
    response = {"data": None}
    result = safe_extract_response_data_or_empty(response)
    assert result == []


def test_safe_extract_response_data_or_empty_with_object_attr():
    """Should work with objects that have data attribute"""
    class MockResponse:
        data = [{"id": 2}]
    
    response = MockResponse()
    result = safe_extract_response_data_or_empty(response)
    assert result == [{"id": 2}]
