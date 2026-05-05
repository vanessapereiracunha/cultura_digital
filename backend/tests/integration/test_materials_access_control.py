import pytest
from httpx import ASGITransport, AsyncClient

from app.domain.errors import ForbiddenError
from main import app


def _requester():
    return {
        "id": "prof-forbidden",
        "profile": "professor",
        "municipalityId": "mun-1",
        "active": True,
    }


@pytest.mark.asyncio
async def test_update_activity_requires_unit_access(monkeypatch):
    monkeypatch.setattr("app.api.modules.activity.controller.get_requester_context", lambda _request: _requester())
    monkeypatch.setattr(
        "app.api.modules.activity.controller.MaterialsPersistence.get_activity_by_id",
        lambda _activity_id: {"id": "act-1", "unidade_id": "unit-1"},
    )
    monkeypatch.setattr(
        "app.api.modules.activity.controller.ensure_unit_access",
        lambda _requester, _unit_id: (_ for _ in ()).throw(ForbiddenError("Sem permissão")),
    )

    payload = {
        "title": "Titulo",
        "objective": "Obj",
        "content": "Conteudo",
        "bnccSkills": [],
        "questions": [],
        "status": "andamento",
    }

    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.put("/api/v1/materials/activity/act-1", json=payload)

    assert response.status_code == 403
    body = response.json()
    assert body["error"]["code"] == "FORBIDDEN"


@pytest.mark.asyncio
async def test_update_lesson_plan_requires_unit_access(monkeypatch):
    monkeypatch.setattr("app.api.modules.lesson_plan.controller.get_requester_context", lambda _request: _requester())
    monkeypatch.setattr(
        "app.api.modules.lesson_plan.controller.MaterialsPersistence.get_lesson_plan_by_id",
        lambda _plan_id: {"id": "plan-1", "unidade_id": "unit-1"},
    )
    monkeypatch.setattr(
        "app.api.modules.lesson_plan.controller.ensure_unit_access",
        lambda _requester, _unit_id: (_ for _ in ()).throw(ForbiddenError("Sem permissão")),
    )

    payload = {
        "titulo": "Plano",
        "duracao": "1 aula",
        "serieAno": "5o ano",
        "objetivos": [],
        "conteudoProgramatico": [],
        "estrategiasEnsino": [],
        "bncc": [],
        "avaliacao": "ok",
        "recursos": [],
        "referencias": [],
        "status": "andamento",
    }

    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.put("/api/v1/materials/lesson-plan/plan-1", json=payload)

    assert response.status_code == 403
    body = response.json()
    assert body["error"]["code"] == "FORBIDDEN"
