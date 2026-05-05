import base64
import json

import pytest
from httpx import ASGITransport, AsyncClient

from app.models.job import JobStatus, MaterialJobResponse
from main import app


def _auth_header(user_id: str) -> dict[str, str]:
    payload = base64.urlsafe_b64encode(json.dumps({"sub": user_id}).encode("utf-8")).decode("utf-8")
    token = f"header.{payload}.signature"
    return {"Authorization": f"Bearer {token}"}


def _build_job(status: JobStatus = JobStatus.QUEUED) -> MaterialJobResponse:
    return MaterialJobResponse(
        id="job-1",
        professorId="prof-1",
        status=status,
        materialType="lesson_plan",
        payload={"unitId": "unit-1", "unitName": "Unidade 1", "serieAno": "5o Ano"},
        attempts=1,
    )


@pytest.mark.asyncio
async def test_enqueue_job_requires_auth():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.post(
            "/api/v1/jobs/materials",
            json={
                "materialType": "lesson_plan",
                "payload": {"unitId": "unit-1", "unitName": "Unidade 1", "serieAno": "5o Ano"},
            },
        )

    assert response.status_code == 401
    body = response.json()
    assert body["error"]["code"] == "UNAUTHORIZED"


@pytest.mark.asyncio
async def test_enqueue_job_success(monkeypatch):
    captured = {}

    monkeypatch.setattr(
        "app.api.modules.jobs.service.extract_user_id_from_auth_header",
        lambda _header: "prof-1",
    )

    def fake_enqueue(professor_id, material_type, payload):
        captured["professor_id"] = professor_id
        captured["material_type"] = material_type
        captured["payload"] = payload
        return _build_job()

    monkeypatch.setattr("app.api.modules.jobs.controller.MaterialJobService.enqueue", fake_enqueue)

    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.post(
            "/api/v1/jobs/materials",
            headers=_auth_header("prof-1"),
            json={
                "materialType": "lesson_plan",
                "payload": {"unitId": "unit-1", "unitName": "Unidade 1", "serieAno": "5o Ano"},
            },
        )

    assert response.status_code == 202
    body = response.json()
    assert body["status"] == "success"
    assert body["data"]["id"] == "job-1"
    assert captured["professor_id"] == "prof-1"


@pytest.mark.asyncio
async def test_get_job_success(monkeypatch):
    monkeypatch.setattr(
        "app.api.modules.jobs.service.extract_user_id_from_auth_header",
        lambda _header: "prof-1",
    )

    def fake_get(job_id, professor_id):
        assert job_id == "job-1"
        assert professor_id == "prof-1"
        return _build_job()

    monkeypatch.setattr("app.api.modules.jobs.controller.MaterialJobService.get", fake_get)

    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.get("/api/v1/jobs/job-1", headers=_auth_header("prof-1"))

    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "success"
    assert body["data"]["id"] == "job-1"


@pytest.mark.asyncio
async def test_process_next_disabled_by_default():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.post("/api/v1/jobs/process-next")

    assert response.status_code == 200
    body = response.json()
    assert body["statusCode"] == 403
    assert body["data"]["processed"] is False


@pytest.mark.asyncio
async def test_process_next_requires_internal_key_config(monkeypatch):
    monkeypatch.setenv("ENABLE_MANUAL_JOB_PROCESS", "true")
    monkeypatch.delenv("INTERNAL_JOB_KEY", raising=False)

    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.post("/api/v1/jobs/process-next")

    assert response.status_code == 503
    body = response.json()
    assert body["statusCode"] == 503
    assert body["error"]["code"] == "SERVICE_UNAVAILABLE"


@pytest.mark.asyncio
async def test_process_next_rejects_invalid_internal_key(monkeypatch):
    monkeypatch.setenv("ENABLE_MANUAL_JOB_PROCESS", "true")
    monkeypatch.setenv("INTERNAL_JOB_KEY", "secret")

    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.post(
            "/api/v1/jobs/process-next",
            headers={"x-internal-key": "wrong"},
        )

    assert response.status_code == 200
    body = response.json()
    assert body["statusCode"] == 403
    assert body["data"]["processed"] is False


@pytest.mark.asyncio
async def test_process_next_returns_no_pending_jobs(monkeypatch):
    async def fake_process_next():
        return None

    monkeypatch.setenv("ENABLE_MANUAL_JOB_PROCESS", "true")
    monkeypatch.setenv("INTERNAL_JOB_KEY", "secret")
    monkeypatch.setattr("app.api.modules.jobs.controller.MaterialJobService.process_next", fake_process_next)

    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.post(
            "/api/v1/jobs/process-next",
            headers={"x-internal-key": "secret"},
        )

    assert response.status_code == 200
    body = response.json()
    assert body["data"]["processed"] is False


@pytest.mark.asyncio
async def test_process_next_returns_processed_job(monkeypatch):
    async def fake_process_next():
        return _build_job(status=JobStatus.SUCCEEDED)

    monkeypatch.setenv("ENABLE_MANUAL_JOB_PROCESS", "true")
    monkeypatch.setenv("INTERNAL_JOB_KEY", "secret")
    monkeypatch.setattr("app.api.modules.jobs.controller.MaterialJobService.process_next", fake_process_next)

    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.post(
            "/api/v1/jobs/process-next",
            headers={"x-internal-key": "secret"},
        )

    assert response.status_code == 200
    body = response.json()
    assert body["data"]["processed"] is True
    assert body["data"]["job"]["status"] == "succeeded"
