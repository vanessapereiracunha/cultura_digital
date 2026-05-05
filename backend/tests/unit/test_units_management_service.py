from app.api.modules.units_management.service import (
    aggregate_unit_status,
    normalize_bncc_codes,
    pick_latest_status_by_unit,
)


def test_normalize_bncc_codes_deduplicates_and_normalizes():
    result = normalize_bncc_codes([" ef01ma01 ", "EF01MA01", "", " ef02ma02 ", None])
    assert result == ["EF01MA01", "EF02MA02"]


def test_aggregate_unit_status_rules():
    assert aggregate_unit_status(("concluida", "concluida", "concluida")) == "concluida"
    assert aggregate_unit_status(("concluida", "pendente", "pendente")) == "andamento"
    assert aggregate_unit_status(("pendente", "pendente", "pendente")) == "pendente"


def test_pick_latest_status_by_unit_uses_latest_timestamp():
    rows = [
        {"unidade_id": "u1", "status": "pendente", "data_geracao": "2026-03-01T10:00:00Z"},
        {"unidade_id": "u1", "status": "concluida", "data_geracao": "2026-03-01T11:00:00Z"},
        {"unidade_id": "u2", "status": "pendente", "data_geracao": "2026-03-01T12:00:00Z"},
    ]

    assert pick_latest_status_by_unit(rows) == {"u1": "concluida", "u2": "pendente"}
