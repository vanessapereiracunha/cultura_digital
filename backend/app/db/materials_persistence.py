"""Database persistence facade for generated materials.

This module keeps the original public API (`MaterialsPersistence`) while
splitting implementation across smaller repositories under `app.db.materials`.
"""

from __future__ import annotations

from typing import Any

from app.db.materials import (
    delete_activity,
    delete_lesson_plan,
    delete_slide,
    get_activity_bncc,
    get_activity_by_id,
    get_activity_questions,
    get_latest_activity,
    get_latest_lesson_plan,
    get_latest_slide,
    get_lesson_plan_bncc,
    get_lesson_plan_by_id,
    get_slide_by_id,
    replace_activity_bncc,
    replace_activity_questions,
    replace_lesson_plan_bncc,
    save_activity,
    save_lesson_plan,
    save_slide,
    set_activity_status,
    set_lesson_plan_status,
    set_slide_status,
    update_activity,
    update_lesson_plan,
    update_slide,
)


class MaterialsPersistence:
    """Compatibility facade used by service and worker layers."""

    @staticmethod
    async def save_lesson_plan(unit_id: str, lesson_plan: Any) -> str:
        return await save_lesson_plan(unit_id, lesson_plan)

    @staticmethod
    def get_latest_lesson_plan(unit_id: str) -> dict | None:
        return get_latest_lesson_plan(unit_id)

    @staticmethod
    def get_lesson_plan_bncc(plan_id: str) -> list[str]:
        return get_lesson_plan_bncc(plan_id)

    @staticmethod
    def get_lesson_plan_by_id(plan_id: str) -> dict | None:
        return get_lesson_plan_by_id(plan_id)

    @staticmethod
    def update_lesson_plan(plan_id: str, payload: dict, expected_updated_at: str | None = None) -> dict:
        return update_lesson_plan(plan_id, payload, expected_updated_at)

    @staticmethod
    def replace_lesson_plan_bncc(plan_id: str, codes: list[str]) -> None:
        replace_lesson_plan_bncc(plan_id, codes)

    @staticmethod
    def delete_lesson_plan(plan_id: str) -> None:
        delete_lesson_plan(plan_id)

    @staticmethod
    def set_lesson_plan_status(plan_id: str, status: str) -> None:
        set_lesson_plan_status(plan_id, status)

    @staticmethod
    async def save_activity(unit_id: str, activity: Any) -> str:
        return await save_activity(unit_id, activity)

    @staticmethod
    def get_latest_activity(unit_id: str) -> dict | None:
        return get_latest_activity(unit_id)

    @staticmethod
    def get_activity_bncc(activity_id: str) -> list[str]:
        return get_activity_bncc(activity_id)

    @staticmethod
    def get_activity_questions(activity_id: str) -> list[dict]:
        return get_activity_questions(activity_id)

    @staticmethod
    def get_activity_by_id(activity_id: str) -> dict | None:
        return get_activity_by_id(activity_id)

    @staticmethod
    def update_activity(activity_id: str, payload: dict, expected_updated_at: str | None = None) -> dict:
        return update_activity(activity_id, payload, expected_updated_at)

    @staticmethod
    def replace_activity_bncc(activity_id: str, skills: list[str]) -> None:
        replace_activity_bncc(activity_id, skills)

    @staticmethod
    def replace_activity_questions(activity_id: str, questions: list[dict]) -> None:
        replace_activity_questions(activity_id, questions)

    @staticmethod
    def delete_activity(activity_id: str) -> None:
        delete_activity(activity_id)

    @staticmethod
    def set_activity_status(activity_id: str, status: str) -> None:
        set_activity_status(activity_id, status)

    @staticmethod
    async def save_slide(unit_id: str, slide_data: dict) -> str:
        return await save_slide(unit_id, slide_data)

    @staticmethod
    def get_latest_slide(unit_id: str) -> dict | None:
        return get_latest_slide(unit_id)

    @staticmethod
    def get_slide_by_id(slide_id: str) -> dict | None:
        return get_slide_by_id(slide_id)

    @staticmethod
    def update_slide(slide_id: str, payload: dict, expected_updated_at: str | None = None) -> dict:
        return update_slide(slide_id, payload, expected_updated_at)

    @staticmethod
    def delete_slide(slide_id: str) -> None:
        delete_slide(slide_id)

    @staticmethod
    def set_slide_status(slide_id: str, status: str) -> None:
        set_slide_status(slide_id, status)

    @staticmethod
    async def save_unit_suggestions(subject_id: str, suggestions: list[dict]) -> list[str]:
        return []
