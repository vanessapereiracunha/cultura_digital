import pytest

from app.domain.errors import BadRequestError
from app.models.job import JobStatus, MaterialJobResponse
from app.services.material_jobs import MaterialJobService


def _build_job(material_type: str = "lesson_plan") -> MaterialJobResponse:
    return MaterialJobResponse(
        id="job-1",
        professorId="prof-1",
        status=JobStatus.QUEUED,
        materialType=material_type,
        payload={
            "unitId": "unit-1",
            "unitName": "Unidade 1",
            "serieAno": "5o Ano",
        },
        attempts=0,
    )


def test_normalize_material_type_aliases():
    assert MaterialJobService._normalize_material_type("lesson-plan") == "lesson_plan"
    assert MaterialJobService._normalize_material_type("lessonplan") == "lesson_plan"
    assert MaterialJobService._normalize_material_type("units") == "unit"
    assert MaterialJobService._normalize_material_type(" activity ") == "activity"


def test_enqueue_normalizes_type_and_persists(monkeypatch):
    captured = {}

    def fake_create_job(professor_id, material_type, payload):
        captured["professor_id"] = professor_id
        captured["material_type"] = material_type
        captured["payload"] = payload
        return _build_job(material_type)

    monkeypatch.setattr("app.services.material_jobs.JobPersistence.create_job", fake_create_job)

    result = MaterialJobService.enqueue(
        professor_id="prof-1",
        material_type="lesson-plan",
        payload={
            "unitId": "unit-1",
            "unitName": "Unidade 1",
            "serieAno": "5o Ano",
        },
    )

    assert captured["professor_id"] == "prof-1"
    assert captured["material_type"] == "lesson_plan"
    assert result.materialType == "lesson_plan"


def test_validate_payload_requires_dict():
    with pytest.raises(BadRequestError, match="payload deve ser um objeto JSON"):
        MaterialJobService._validate_payload("activity", [])


def test_validate_payload_rejects_invalid_material_type():
    with pytest.raises(BadRequestError, match="materialType inválido"):
        MaterialJobService._validate_payload("foo", {"a": 1})


def test_validate_payload_rejects_missing_required_fields():
    with pytest.raises(BadRequestError, match="Payload inválido"):
        MaterialJobService._validate_payload("lesson_plan", {"unitId": "u-1"})


@pytest.mark.asyncio
async def test_process_next_marks_job_succeeded(monkeypatch):
    job = _build_job("lesson_plan")
    succeeded = MaterialJobResponse(
        id="job-1",
        professorId="prof-1",
        status=JobStatus.SUCCEEDED,
        materialType="lesson_plan",
        payload=job.payload,
        result={"ok": True},
        attempts=1,
    )
    captured = {}

    async def fake_execute(material_type, payload):
        captured["material_type"] = material_type
        captured["payload"] = payload
        return {"ok": True}

    def fake_mark_succeeded(job_id, result):
        captured["job_id"] = job_id
        captured["result"] = result
        return succeeded

    monkeypatch.setattr("app.services.material_jobs.JobPersistence.claim_next_job", lambda: job)
    monkeypatch.setattr("app.services.material_jobs.MaterialJobService._execute", fake_execute)
    monkeypatch.setattr("app.services.material_jobs.JobPersistence.mark_succeeded", fake_mark_succeeded)

    result = await MaterialJobService.process_next()

    assert result is not None
    assert result.status == JobStatus.SUCCEEDED
    assert captured["job_id"] == "job-1"
    assert captured["material_type"] == "lesson_plan"


@pytest.mark.asyncio
async def test_process_next_marks_job_failed_when_execution_raises(monkeypatch):
    job = _build_job("unit")
    failed = MaterialJobResponse(
        id="job-1",
        professorId="prof-1",
        status=JobStatus.FAILED,
        materialType="unit",
        payload=job.payload,
        error={"message": "boom", "type": "RuntimeError"},
        attempts=1,
    )
    captured = {}

    async def fake_execute(material_type, payload):
        raise RuntimeError("boom")

    def fake_mark_failed(job_id, error):
        captured["job_id"] = job_id
        captured["error"] = error
        return failed

    monkeypatch.setattr("app.services.material_jobs.JobPersistence.claim_next_job", lambda: job)
    monkeypatch.setattr("app.services.material_jobs.MaterialJobService._execute", fake_execute)
    monkeypatch.setattr("app.services.material_jobs.JobPersistence.mark_failed", fake_mark_failed)

    result = await MaterialJobService.process_next()

    assert result is not None
    assert result.status == JobStatus.FAILED
    assert captured["job_id"] == "job-1"
    assert captured["error"]["type"] == "RuntimeError"
