from __future__ import annotations

from typing import Any, Dict, Optional

from app.db.supabase import supabase
from app.models.job import JobStatus, MaterialJobResponse


class JobPersistence:
    @staticmethod
    def create_job(professor_id: str, material_type: str, payload: Dict[str, Any]) -> MaterialJobResponse:
        response = (
            supabase.table("material_job")
            .insert(
                {
                    "professor_id": professor_id,
                    "material_type": material_type,
                    "payload": payload,
                    "status": JobStatus.QUEUED.value,
                    "attempts": 0,
                }
            )
            .execute()
        )

        if not response.data:
            raise RuntimeError("Falha ao criar job na fila")

        return JobPersistence._to_model(response.data[0])

    @staticmethod
    def create_job_log(
        professor_id: str,
        material_type: str,
        payload: Dict[str, Any],
        status: JobStatus,
        result: Optional[Dict[str, Any]] = None,
        error: Optional[Dict[str, Any]] = None,
    ) -> MaterialJobResponse:
        if status not in {JobStatus.SUCCEEDED, JobStatus.FAILED}:
            raise RuntimeError("Status inválido para log direto de job")

        response = (
            supabase.table("material_job")
            .insert(
                {
                    "professor_id": professor_id,
                    "material_type": material_type,
                    "payload": payload,
                    "status": status.value,
                    "attempts": 1,
                    "result": result,
                    "error": error,
                }
            )
            .execute()
        )

        if not response.data:
            raise RuntimeError("Falha ao registrar log de job")

        return JobPersistence._to_model(response.data[0])

    @staticmethod
    def get_job(job_id: str, professor_id: str) -> Optional[MaterialJobResponse]:
        response = (
            supabase.table("material_job")
            .select("*")
            .eq("id", job_id)
            .eq("professor_id", professor_id)
            .limit(1)
            .execute()
        )

        if not response.data:
            return None

        return JobPersistence._to_model(response.data[0])

    @staticmethod
    def claim_next_job() -> Optional[MaterialJobResponse]:
        queued = (
            supabase.table("material_job")
            .select("*")
            .eq("status", JobStatus.QUEUED.value)
            .order("created_at")
            .limit(1)
            .execute()
        )

        if not queued.data:
            return None

        job = queued.data[0]

        claimed = (
            supabase.table("material_job")
            .update(
                {
                    "status": JobStatus.PROCESSING.value,
                    "attempts": (job.get("attempts") or 0) + 1,
                }
            )
            .eq("id", job["id"])
            .eq("status", JobStatus.QUEUED.value)
            .execute()
        )

        if not claimed.data:
            return None

        return JobPersistence._to_model(claimed.data[0])

    @staticmethod
    def mark_succeeded(job_id: str, result: Dict[str, Any]) -> MaterialJobResponse:
        response = (
            supabase.table("material_job")
            .update(
                {
                    "status": JobStatus.SUCCEEDED.value,
                    "result": result,
                    "error": None,
                }
            )
            .eq("id", job_id)
            .execute()
        )

        if not response.data:
            raise RuntimeError(f"Falha ao marcar job {job_id} como concluido")

        return JobPersistence._to_model(response.data[0])

    @staticmethod
    def mark_failed(job_id: str, error: Dict[str, Any]) -> MaterialJobResponse:
        response = (
            supabase.table("material_job")
            .update(
                {
                    "status": JobStatus.FAILED.value,
                    "error": error,
                }
            )
            .eq("id", job_id)
            .execute()
        )

        if not response.data:
            raise RuntimeError(f"Falha ao marcar job {job_id} como falha")

        return JobPersistence._to_model(response.data[0])

    @staticmethod
    def _to_model(row: Dict[str, Any]) -> MaterialJobResponse:
        return MaterialJobResponse(
            id=str(row.get("id")),
            professorId=str(row.get("professor_id") or ""),
            status=JobStatus(row.get("status", JobStatus.QUEUED.value)),
            materialType=row.get("material_type", ""),
            payload=row.get("payload") or {},
            result=row.get("result"),
            error=row.get("error"),
            attempts=row.get("attempts") or 0,
            createdAt=row.get("created_at"),
            updatedAt=row.get("updated_at"),
        )
