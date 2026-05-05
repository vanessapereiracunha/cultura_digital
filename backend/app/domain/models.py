from __future__ import annotations

from dataclasses import dataclass
import re
from typing import Any, Dict, List, Optional

from app.domain.errors import UpstreamError


def _require_str(data: Dict[str, Any], key: str) -> str:
    value = data.get(key)
    if not isinstance(value, str):
        raise UpstreamError(f"Campo inválido em resposta do modelo: {key}")
    return value


def _require_list_str(data: Dict[str, Any], key: str) -> List[str]:
    value = data.get(key)
    if not isinstance(value, list) or not all(isinstance(v, str) for v in value):
        raise UpstreamError(f"Campo inválido em resposta do modelo: {key}")
    return value


_ALTERNATIVE_PREFIX_RE = re.compile(r"^\s*(?:\(?[A-Da-d]\)?\s*[\)\.\:\-]?\s+)+")


def _normalize_alternative(text: str) -> str:
    normalized = text.strip()
    previous = None
    while normalized and normalized != previous:
        previous = normalized
        normalized = _ALTERNATIVE_PREFIX_RE.sub("", normalized).strip()
    return normalized


@dataclass(frozen=True)
class UnitSuggestionQuery:
    disciplina: str
    serieAno: str


@dataclass(frozen=True)
class ActivitySpec:
    disciplina: str
    assunto: str
    nivel: str


@dataclass(frozen=True)
class LessonPlanSpec:
    disciplina: str
    serieAno: str
    unidade: str
    descricao: str


@dataclass(frozen=True)
class SlidesSpec:
    topic: str
    slides_count: int
    language: str
    serieAno: Optional[str] = None


@dataclass(frozen=True)
class UnitSuggestion:
    nome: str
    descricao: str

    @staticmethod
    def from_dict(data: Dict[str, Any]) -> "UnitSuggestion":
        return UnitSuggestion(
            nome=_require_str(data, "nome"),
            descricao=_require_str(data, "descricao"),
        )

    def to_dict(self) -> Dict[str, Any]:
        return {"nome": self.nome, "descricao": self.descricao}


@dataclass(frozen=True)
class ActivityQuestion:
    enunciado: str
    alternativas: List[str]
    correta: str

    @staticmethod
    def from_dict(data: Dict[str, Any]) -> "ActivityQuestion":
        enunciado = _require_str(data, "enunciado")
        alternativas = [_normalize_alternative(item) for item in _require_list_str(data, "alternativas")]
        correta = _require_str(data, "correta").strip()
        match = re.match(r"^\s*\(?([A-Da-d])\)?(?:\s*[\)\.\:\-])?\s*$", correta)
        if match:
            correta = match.group(1).upper()
        else:
            correta = _normalize_alternative(correta)
        if correta and (correta[0].upper() not in {"A", "B", "C", "D"}):
            raise UpstreamError("Campo inválido em resposta do modelo: correta")
        return ActivityQuestion(enunciado=enunciado, alternativas=alternativas, correta=correta)

    def to_dict(self) -> Dict[str, Any]:
        return {
            "enunciado": self.enunciado,
            "alternativas": list(self.alternativas),
            "correta": self.correta,
        }


@dataclass(frozen=True)
class Activity:
    title: str
    objective: str
    bncc_skills: List[str]
    content: str
    questions: List[ActivityQuestion]

    @staticmethod
    def from_dict(data: Dict[str, Any]) -> "Activity":
        title = _require_str(data, "title")
        objective = _require_str(data, "objective")
        bncc_skills = _require_list_str(data, "bncc_skills")
        content = _require_str(data, "content")
        questions_raw = data.get("questions")
        if not isinstance(questions_raw, list) or not all(isinstance(q, dict) for q in questions_raw):
            raise UpstreamError("Campo inválido em resposta do modelo: questions")
        questions = [ActivityQuestion.from_dict(q) for q in questions_raw]
        return Activity(
            title=title,
            objective=objective,
            bncc_skills=bncc_skills,
            content=content,
            questions=questions,
        )

    def to_dict(self) -> Dict[str, Any]:
        return {
            "title": self.title,
            "objective": self.objective,
            "bncc_skills": list(self.bncc_skills),
            "content": self.content,
            "questions": [q.to_dict() for q in self.questions],
        }


@dataclass(frozen=True)
class LessonPlan:
    titulo: str
    duracao: str
    serieAno: str
    objetivos: List[str]
    conteudoProgramatico: List[str]
    estrategiasEnsino: List[str]
    bncc: List[str]
    avaliacao: str
    recursos: List[str]
    referencias: List[str]

    @staticmethod
    def from_dict(data: Dict[str, Any]) -> "LessonPlan":
        return LessonPlan(
            titulo=_require_str(data, "titulo"),
            duracao=_require_str(data, "duracao"),
            serieAno=_require_str(data, "serieAno"),
            objetivos=_require_list_str(data, "objetivos"),
            conteudoProgramatico=_require_list_str(data, "conteudoProgramatico"),
            estrategiasEnsino=_require_list_str(data, "estrategiasEnsino"),
            bncc=_require_list_str(data, "bncc"),
            avaliacao=_require_str(data, "avaliacao"),
            recursos=_require_list_str(data, "recursos"),
            referencias=_require_list_str(data, "referencias"),
        )

    def to_dict(self) -> Dict[str, Any]:
        return {
            "titulo": self.titulo,
            "duracao": self.duracao,
            "serieAno": self.serieAno,
            "objetivos": list(self.objetivos),
            "conteudoProgramatico": list(self.conteudoProgramatico),
            "estrategiasEnsino": list(self.estrategiasEnsino),
            "bncc": list(self.bncc),
            "avaliacao": self.avaliacao,
            "recursos": list(self.recursos),
            "referencias": list(self.referencias),
        }
