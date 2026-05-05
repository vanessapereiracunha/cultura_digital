from __future__ import annotations

from collections import defaultdict
from datetime import datetime, timedelta
from typing import Any

from app.api.router_helpers import extract_response_data, extract_response_error
from app.db.supabase import supabase
from app.domain.errors import AppError


def safe_text(value: Any) -> str:
    text = str(value or "").strip()
    return text if text else "Não informado"


def build_trend(plans: list[dict[str, Any]], activities: list[dict[str, Any]], slides: list[dict[str, Any]], days: int = 30):
    end = datetime.utcnow().date()
    start = end - timedelta(days=days - 1)

    by_day = {
        (start + timedelta(days=i)).isoformat(): {
            "date": (start + timedelta(days=i)).isoformat(),
            "plans": 0,
            "activities": 0,
            "slides": 0,
        }
        for i in range(days)
    }

    for row in plans:
        dt = str(row.get("data_geracao") or "")[:10]
        if dt in by_day:
            by_day[dt]["plans"] += 1

    for row in activities:
        dt = str(row.get("data_geracao") or "")[:10]
        if dt in by_day:
            by_day[dt]["activities"] += 1

    for row in slides:
        dt = str(row.get("data_geracao") or "")[:10]
        if dt in by_day:
            by_day[dt]["slides"] += 1

    return list(by_day.values())


def aggregate_metrics_data(requester: dict[str, Any], municipality_id: str | None, start_date: str | None, end_date: str | None) -> dict[str, Any]:
    professors_query = supabase.table("usuario").select("id", count="exact").eq("tipo_perfil", "professor")

    if requester["profile"] == "gestor":
        professors_query = professors_query.eq("municipio_id", requester["municipalityId"])
    elif municipality_id:
        professors_query = professors_query.eq("municipio_id", municipality_id)

    professors_response = professors_query.execute()
    professors_error = extract_response_error(professors_response)
    if professors_error:
        raise AppError(message=professors_error, status_code=400, error_code="BAD_REQUEST")

    total_professors = int(getattr(professors_response, "count", 0) or 0)

    professors_rows = extract_response_data(
        supabase.table("usuario")
        .select("id")
        .eq("tipo_perfil", "professor")
        .eq("municipio_id", requester["municipalityId"] if requester["profile"] == "gestor" else municipality_id)
        .execute()
    ) if (requester["profile"] == "gestor" or municipality_id) else None

    professor_ids = [row["id"] for row in (professors_rows or [])]

    disciplines_query = supabase.table("disciplinas").select("id, nome, area_ensino, professor_id")
    if professor_ids:
        disciplines_query = disciplines_query.in_("professor_id", professor_ids)

    disciplines_response = disciplines_query.execute()
    disciplines_error = extract_response_error(disciplines_response)
    if disciplines_error:
        raise AppError(message=disciplines_error, status_code=400, error_code="BAD_REQUEST")

    disciplines = extract_response_data(disciplines_response) or []
    discipline_by_id = {
        row["id"]: {"name": safe_text(row.get("nome")), "area": safe_text(row.get("area_ensino"))}
        for row in disciplines
    }
    discipline_ids = list(discipline_by_id.keys())

    units_query = supabase.table("unidades").select("id, disciplina_id")
    if discipline_ids:
        units_query = units_query.in_("disciplina_id", discipline_ids)
    elif professor_ids:
        units_query = units_query.in_("disciplina_id", ["__none__"])

    units_response = units_query.execute()
    units_error = extract_response_error(units_response)
    if units_error:
        raise AppError(message=units_error, status_code=400, error_code="BAD_REQUEST")

    units = extract_response_data(units_response) or []
    unit_ids = [row["id"] for row in units]
    unit_discipline = {row["id"]: row.get("disciplina_id") for row in units}

    def material_query(table_name: str):
        query = supabase.table(table_name).select("id, unidade_id, data_geracao")
        if unit_ids:
            query = query.in_("unidade_id", unit_ids)
        elif professor_ids:
            query = query.in_("unidade_id", ["__none__"])
        if start_date:
            query = query.gte("data_geracao", start_date)
        if end_date:
            query = query.lte("data_geracao", end_date)
        return query.execute()

    plans_response = material_query("plano_aula")
    activities_response = material_query("atividade_avaliativa")
    slides_response = material_query("slide")

    for response in (plans_response, activities_response, slides_response):
        response_error = extract_response_error(response)
        if response_error:
            raise AppError(message=response_error, status_code=400, error_code="BAD_REQUEST")

    plans = extract_response_data(plans_response) or []
    activities = extract_response_data(activities_response) or []
    slides = extract_response_data(slides_response) or []

    def aggregate(materials: list[dict[str, Any]]):
        by_area: dict[str, int] = defaultdict(int)
        by_discipline: dict[str, dict[str, Any]] = {}

        for row in materials:
            unit_id = row.get("unidade_id")
            discipline_id = unit_discipline.get(unit_id)
            discipline = discipline_by_id.get(discipline_id, {"name": "Não informado", "area": "Não informado"})
            name = discipline["name"]
            area = discipline["area"]

            by_area[area] += 1
            current = by_discipline.get(name, {"discipline": name, "area": area, "count": 0})
            current["count"] += 1
            by_discipline[name] = current

        by_area_rows = [{"area": area, "count": count} for area, count in by_area.items()]
        by_area_rows.sort(key=lambda item: item["count"], reverse=True)

        by_discipline_rows = list(by_discipline.values())
        by_discipline_rows.sort(key=lambda item: item["count"], reverse=True)

        return by_area_rows, by_discipline_rows

    plans_by_area, plans_by_discipline = aggregate(plans)
    activities_by_area, activities_by_discipline = aggregate(activities)
    slides_by_area, slides_by_discipline = aggregate(slides)

    trend = build_trend(plans, activities, slides)

    return {
        "totalProfessors": total_professors,
        "totalDisciplines": len(disciplines),
        "totalUnits": len(units),
        "totalPlans": len(plans),
        "totalActivities": len(activities),
        "totalSlides": len(slides),
        "plansByDiscipline": plans_by_discipline,
        "plansByArea": plans_by_area,
        "activitiesByDiscipline": activities_by_discipline,
        "activitiesByArea": activities_by_area,
        "slidesByDiscipline": slides_by_discipline,
        "slidesByArea": slides_by_area,
        "generationTrend": trend,
    }
