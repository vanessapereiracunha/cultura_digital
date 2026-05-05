import pytest
from httpx import ASGITransport, AsyncClient

from main import app


@pytest.mark.asyncio
async def test_blocks_sql_injection_payload():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.post(
            "/api/v1/materials/activity/generate",
            json={
                "unitId": "unit-1",
                "unitName": "Aula'; DROP TABLE usuario; --",
                "subjectName": "Matematica",
                "serieAno": "5o Ano",
            },
        )

    assert response.status_code == 400
    body = response.json()
    assert body["status"] == "error"
    assert body["error"]["code"] == "BAD_REQUEST"


@pytest.mark.asyncio
async def test_blocks_xss_injection_payload():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.post(
            "/api/v1/materials/activity/generate",
            json={
                "unitId": "unit-1",
                "unitName": "<script>alert('xss')</script>",
                "subjectName": "Matematica",
                "serieAno": "5o Ano",
            },
        )

    assert response.status_code == 400
    body = response.json()
    assert body["status"] == "error"
    assert body["error"]["code"] == "BAD_REQUEST"


@pytest.mark.asyncio
async def test_allows_clean_payload_to_reach_validation_layer():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.post(
            "/api/v1/materials/activity/generate",
            json={
                "unitId": "unit-1",
                "unitName": "Unidade 1",
                "subjectName": "Matematica",
                "serieAno": "5o Ano",
            },
        )

    # Should not be blocked by injection middleware.
    assert response.status_code != 400
