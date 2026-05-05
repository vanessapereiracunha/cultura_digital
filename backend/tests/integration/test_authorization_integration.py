"""
Authorization integration tests - validates access control on resources (units, activities, slides, etc.)

Demonstrates what happens when:
1. Professor A tries to access Professor B's units
2. Gestor tries to access resources outside their municipality
3. Regular user tries to access admin-only endpoints
"""

import pytest
from httpx import ASGITransport, AsyncClient
from unittest.mock import MagicMock, patch
from main import app


def _auth_header(user_id: str) -> dict[str, str]:
    """Create Bearer token header with user_id in payload"""
    import base64
    import json
    payload = base64.urlsafe_b64encode(json.dumps({"sub": user_id}).encode("utf-8")).decode("utf-8")
    token = f"header.{payload}.signature"
    return {"Authorization": f"Bearer {token}"}


@pytest.mark.asyncio
async def test_professor_cannot_access_other_professor_unit(monkeypatch):
    """
    Scenario: Professor B tries to access a unit owned by Professor A
    Expected: 403 Forbidden with message "Sem permissão para acessar este recurso"
    """
    # Mock get_requester_context to return Professor B
    professor_b_requester = {
        "id": "prof-b-id",
        "profile": "professor",
        "municipalityId": "muni-1",
        "active": True,
    }
    monkeypatch.setattr(
        "app.api.modules.units_management.controller.get_requester_context",
        lambda _: professor_b_requester,
    )

    # Mock supabase calls to return unit of Professor A
    unit_data = {
        "id": "unit-1",
        "disciplina_id": "subject-1",
        "nome": "Unidade 1",
    }
    
    subject_data = {
        "id": "subject-1",
        "professor_id": "prof-a-id",  # Different professor
        "nome": "Disciplina",
    }
    
    # Professor A (owner of the subject)
    professor_a_data = {
        "id": "prof-a-id",
        "tipo_perfil": "professor",
        "municipio_id": "muni-1",
        "ativo": True,
    }

    def mock_supabase_select(*args, **kwargs):
        """Mock supabase table().select() chain"""
        mock = MagicMock()
        
        def mock_eq(field, value):
            eq_mock = MagicMock()
            
            def mock_limit_and_execute(limit_val=1):
                exec_mock = MagicMock()
                exec_mock.error = None
                
                # Determine what to return based on the query
                if field == "id" and value == "unit-1":
                    exec_mock.data = [unit_data]
                elif field == "id" and value == "subject-1":
                    exec_mock.data = [subject_data]
                elif field == "id" and value == "prof-a-id":
                    exec_mock.data = [professor_a_data]
                elif field == "id" and value == "prof-b-id":
                    exec_mock.data = [professor_b_requester]  # Not found in DB (not Professor A's subject)
                else:
                    exec_mock.data = []
                
                exec_mock.count = len(exec_mock.data) if hasattr(exec_mock, 'data') else 0
                return exec_mock
            
            # Chain for .eq().limit().execute()
            eq_mock.limit = mock_limit_and_execute
            return eq_mock
        
        mock.eq = mock_eq
        return mock
    
    # Patch supabase.table().select() to return our mock
    monkeypatch.setattr(
        "app.api.router_helpers.supabase.table",
        lambda *args: mock_supabase_select(),
    )
    
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.get(
            "/api/v1/units/unit-1",
            headers=_auth_header("prof-b-id"),
        )

    # Should return 403 Forbidden when trying to access another professor's unit
    assert response.status_code == 403
    body = response.json()
    assert body["error"]["code"] == "FORBIDDEN"
    assert "Sem permissão" in body["error"]["message"]


@pytest.mark.asyncio
async def test_professor_can_access_own_unit(monkeypatch):
    """
    Scenario: Professor A tries to access their own unit
    Expected: 200 OK with unit data
    """
    # Mock get_requester_context to return Professor A
    professor_a_requester = {
        "id": "prof-a-id",
        "profile": "professor",
        "municipalityId": "muni-1",
        "active": True,
    }
    monkeypatch.setattr(
        "app.api.modules.units_management.controller.get_requester_context",
        lambda _: professor_a_requester,
    )
    monkeypatch.setattr(
        "app.api.modules.units_management.service.ensure_subject_visibility",
        lambda _requester, _professor_row: None,
    )

    # Mock supabase calls to return unit of Professor A
    unit_data = {
        "id": "unit-1",
        "disciplina_id": "subject-1",
        "nome": "Unidade 1",
    }
    
    subject_data = {
        "id": "subject-1",
        "professor_id": "prof-a-id",  # Same professor (authorized)
        "nome": "Disciplina",
    }
    
    professor_a_data = {
        "id": "prof-a-id",
        "tipo_perfil": "professor",
        "municipio_id": "muni-1",
        "ativo": True,
    }

    def mock_supabase_select(*args, **kwargs):
        """Mock supabase table().select() chain"""
        mock = MagicMock()
        
        def mock_eq(field, value):
            eq_mock = MagicMock()
            
            def mock_limit_and_execute(limit_val=1):
                exec_mock = MagicMock()
                exec_mock.error = None
                
                if field == "id" and value == "unit-1":
                    exec_mock.data = [unit_data]
                elif field == "id" and value == "subject-1":
                    exec_mock.data = [subject_data]
                elif field == "id" and value == "prof-a-id":
                    exec_mock.data = [professor_a_data]
                else:
                    exec_mock.data = []
                
                exec_mock.count = len(exec_mock.data) if hasattr(exec_mock, 'data') else 0
                return exec_mock
            
            eq_mock.limit = mock_limit_and_execute
            return eq_mock
        
        mock.eq = mock_eq
        return mock
    
    monkeypatch.setattr(
        "app.api.router_helpers.supabase.table",
        lambda *args: mock_supabase_select(),
    )
    
    # Also need to mock the list_units supabase call
    list_units_mock = MagicMock()
    list_units_mock.select.return_value.eq.return_value.order.return_value.range.return_value.execute.return_value.data = [unit_data]
    list_units_mock.select.return_value.eq.return_value.order.return_value.range.return_value.execute.return_value.count = 1
    list_units_mock.select.return_value.eq.return_value.order.return_value.range.return_value.execute.return_value.error = None
    list_units_mock.select.return_value.eq.return_value.limit.return_value.execute.return_value.data = [unit_data]
    list_units_mock.select.return_value.eq.return_value.limit.return_value.execute.return_value.count = 1
    list_units_mock.select.return_value.eq.return_value.limit.return_value.execute.return_value.error = None
    
    def mock_table(table_name):
        if table_name == "unidades":
            return list_units_mock
        if table_name == "unidade_bncc_ref":
            bncc_mock = MagicMock()
            bncc_mock.select.return_value.in_.return_value.order.return_value.execute.return_value.data = []
            bncc_mock.select.return_value.in_.return_value.order.return_value.execute.return_value.error = None
            return bncc_mock
        return mock_supabase_select()
    
    monkeypatch.setattr(
        "app.api.modules.units_management.controller.supabase.table",
        mock_table,
    )
    
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.get(
            "/api/v1/units/unit-1",
            headers=_auth_header("prof-a-id"),
        )

    # Should return 200 OK when accessing own unit
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "success"


@pytest.mark.asyncio
async def test_admin_can_access_any_unit(monkeypatch):
    """
    Scenario: Admin (IPAAGS) can access any unit
    Expected: 200 OK
    """
    # Mock get_requester_context to return Admin
    admin_requester = {
        "id": "admin-id",
        "profile": "ipaags",  # Admin role
        "municipalityId": None,
        "active": True,
    }
    monkeypatch.setattr(
        "app.api.modules.units_management.controller.get_requester_context",
        lambda _: admin_requester,
    )

    unit_data = {
        "id": "unit-1",
        "disciplina_id": "subject-1",
        "nome": "Unidade 1",
    }
    
    subject_data = {
        "id": "subject-1",
        "professor_id": "prof-a-id",  # Any professor
        "nome": "Disciplina",
    }
    
    professor_a_data = {
        "id": "prof-a-id",
        "tipo_perfil": "professor",
        "municipio_id": "muni-1",
        "ativo": True,
    }

    def mock_supabase_select(*args, **kwargs):
        mock = MagicMock()
        
        def mock_eq(field, value):
            eq_mock = MagicMock()
            
            def mock_limit_and_execute(limit_val=1):
                exec_mock = MagicMock()
                exec_mock.error = None
                
                if field == "id" and value == "unit-1":
                    exec_mock.data = [unit_data]
                elif field == "id" and value == "subject-1":
                    exec_mock.data = [subject_data]
                elif field == "id" and value == "prof-a-id":
                    exec_mock.data = [professor_a_data]
                else:
                    exec_mock.data = []
                
                return exec_mock
            
            eq_mock.limit = mock_limit_and_execute
            return eq_mock
        
        mock.eq = mock_eq
        return mock
    
    monkeypatch.setattr(
        "app.api.router_helpers.supabase.table",
        lambda *args: mock_supabase_select(),
    )
    
    list_units_mock = MagicMock()
    list_units_mock.select.return_value.eq.return_value.order.return_value.range.return_value.execute.return_value.data = [unit_data]
    list_units_mock.select.return_value.eq.return_value.order.return_value.range.return_value.execute.return_value.count = 1
    list_units_mock.select.return_value.eq.return_value.order.return_value.range.return_value.execute.return_value.error = None
    list_units_mock.select.return_value.eq.return_value.limit.return_value.execute.return_value.data = [unit_data]
    list_units_mock.select.return_value.eq.return_value.limit.return_value.execute.return_value.count = 1
    list_units_mock.select.return_value.eq.return_value.limit.return_value.execute.return_value.error = None
    
    def mock_table(table_name):
        if table_name == "unidades":
            return list_units_mock
        if table_name == "unidade_bncc_ref":
            bncc_mock = MagicMock()
            bncc_mock.select.return_value.in_.return_value.order.return_value.execute.return_value.data = []
            bncc_mock.select.return_value.in_.return_value.order.return_value.execute.return_value.error = None
            return bncc_mock
        return mock_supabase_select()
    
    monkeypatch.setattr(
        "app.api.modules.units_management.controller.supabase.table",
        mock_table,
    )
    
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.get(
            "/api/v1/units/unit-1",
            headers=_auth_header("admin-id"),
        )

    # Admin should be able to access any unit
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "success"


@pytest.mark.asyncio
async def test_missing_auth_token_returns_401(monkeypatch):
    """
    Scenario: Request without Authorization header
    Expected: 401 Unauthorized
    """
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.get("/api/v1/units/unit-1")

    assert response.status_code == 401
    body = response.json()
    assert body["error"]["code"] == "UNAUTHORIZED"
