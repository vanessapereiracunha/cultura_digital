from __future__ import annotations

import asyncio
import base64
import concurrent.futures
import html as html_lib
import os
import re
import sys
from pathlib import Path
from typing import Any, List

from fpdf import FPDF


def _safe_text(value: Any) -> str:
    text = "" if value is None else str(value)
    return text.encode("latin-1", "replace").decode("latin-1")


def _full_width(pdf: FPDF) -> float:
    return max(10.0, float(pdf.w - pdf.l_margin - pdf.r_margin))


def _safe_multicell(pdf: FPDF, h: float, text: Any) -> None:
    # Keep cursor inside printable area; fpdf can fail if x drifts to right margin.
    pdf.set_x(pdf.l_margin)
    pdf.multi_cell(_full_width(pdf), h, _safe_text(text))


_ALT_PREFIX_RE = re.compile(r"^\s*(?:\(?[A-Da-d]\)?\s*[\)\.\:\-]?\s+)+")

_DEFAULT_HEADER_HEIGHT = 28.0
_DEFAULT_LOGO_HEIGHT = 18.0
_MAX_LETTERHEAD_HEIGHT = 60.0


def _ensure_playwright_subprocess_support() -> None:
    if sys.platform != "win32":
        return
    try:
        asyncio.set_event_loop_policy(asyncio.WindowsProactorEventLoopPolicy())
    except Exception:
        return


def _escape_html(value: Any) -> str:
    return html_lib.escape("" if value is None else str(value), quote=True)


def _file_to_data_url(path: str | None) -> str | None:
    if not path:
        return None
    try:
        p = Path(path)
        if not p.exists() or not p.is_file():
            return None
        data = p.read_bytes()
    except Exception:
        return None

    suffix = p.suffix.lower().lstrip(".")
    mime = {
        "png": "image/png",
        "jpg": "image/jpeg",
        "jpeg": "image/jpeg",
        "webp": "image/webp",
        "gif": "image/gif",
        "svg": "image/svg+xml",
    }.get(suffix, "application/octet-stream")
    b64 = base64.b64encode(data).decode("ascii")
    return f"data:{mime};base64,{b64}"


def _render_html_to_pdf_bytes_sync(html_content: str) -> bytes:
    _ensure_playwright_subprocess_support()
    try:
        from playwright.sync_api import sync_playwright
    except Exception as exc:
        raise RuntimeError("Dependência playwright não está instalada") from exc

    if not isinstance(html_content, str) or not html_content.strip():
        raise RuntimeError("HTML vazio")

    with sync_playwright() as p:
        browser = p.chromium.launch()
        context = browser.new_context()
        page = context.new_page()

        page.set_content(html_content, wait_until="domcontentloaded")
        page.emulate_media(media="print")
        page.evaluate("() => (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve()")
        page.wait_for_timeout(200)

        pdf_bytes = page.pdf(
            format="A4",
            print_background=True,
            prefer_css_page_size=True,
            margin={"top": "0mm", "right": "0mm", "bottom": "0mm", "left": "0mm"},
        )

        context.close()
        browser.close()

    if not isinstance(pdf_bytes, (bytes, bytearray)):
        raise RuntimeError("Falha ao gerar PDF")
    return bytes(pdf_bytes)


def _render_html_to_pdf_bytes(html_content: str) -> bytes:
    try:
        asyncio.get_running_loop()
    except RuntimeError:
        return _render_html_to_pdf_bytes_sync(html_content)

    with concurrent.futures.ThreadPoolExecutor(max_workers=1) as executor:
        future = executor.submit(_render_html_to_pdf_bytes_sync, html_content)
        return future.result()


def _allow_fpdf_fallback() -> bool:
    raw = (os.getenv("MATERIAL_PDF_ALLOW_FPDF_FALLBACK") or "").strip().lower()
    return raw in {"1", "true", "yes", "y", "on"}


def _build_location_line(municipality_name: Any, municipality_state: Any) -> str:
    name = ("" if municipality_name is None else str(municipality_name)).strip()
    state = ("" if municipality_state is None else str(municipality_state)).strip()
    if name and state:
        return f"{name} - {state}"
    return name or state


def _read_template(template_name: str) -> str:
    root = Path(__file__).resolve().parent / "pdf_templates"
    path = root / template_name
    return path.read_text(encoding="utf-8")


def _apply_placeholders(template: str, values: dict[str, str]) -> str:
    out = template
    for key, value in values.items():
        out = out.replace(f"{{{{{key}}}}}", value)
    return out


def _render_list_ul(values: list[Any]) -> str:
    items = [v for v in values if v is not None and str(v).strip()]
    if not items:
        return "<ul><li>-</li></ul>"
    li = "".join([f"<li>{_escape_html(v)}</li>" for v in items])
    return f"<ul>{li}</ul>"


_BNCC_CODE_RE = re.compile(r"^\s*([A-Z]{2}\d{2}[A-Z]{2}\d{2,})\s*(?:[\-—–]\s*)?(.*)$")


def _render_bncc_ul(values: list[Any]) -> str:
    items = [v for v in values if v is not None and str(v).strip()]
    if not items:
        return "<ul><li class=\"bncc-item\">-</li></ul>"

    out: list[str] = []
    for raw in items:
        text = str(raw).strip()
        m = _BNCC_CODE_RE.match(text)
        if m:
            code = m.group(1)
            rest = (m.group(2) or "").strip()
            if rest:
                out.append(
                    f"<li class=\"bncc-item\"><span class=\"codigo\">{_escape_html(code)}</span> — {_escape_html(rest)}</li>"
                )
            else:
                out.append(f"<li class=\"bncc-item\"><span class=\"codigo\">{_escape_html(code)}</span></li>")
        else:
            out.append(f"<li class=\"bncc-item\">{_escape_html(text)}</li>")
    return f"<ul>{''.join(out)}</ul>"


def _render_strategies_ul(values: list[Any]) -> str:
    items = [v for v in values if v is not None and str(v).strip()]
    if not items:
        return "<ul><li class=\"estrategia-item\">-</li></ul>"

    out: list[str] = []
    for raw in items:
        text = str(raw).strip()
        if ":" in text and text.index(":") <= 60:
            etapa, rest = text.split(":", 1)
            out.append(
                f"<li class=\"estrategia-item\"><span class=\"etapa\">{_escape_html(etapa.strip())}:</span>{_escape_html(rest)}</li>"
            )
        else:
            out.append(f"<li class=\"estrategia-item\">{_escape_html(text)}</li>")
    return f"<ul>{''.join(out)}</ul>"


def _activity_questions_to_html(questions: list[Any]) -> str:
    q_blocks: list[str] = []
    for idx, q in enumerate(questions, start=1):
        if not isinstance(q, dict):
            continue
        enunciado = _escape_html(q.get("enunciado") or "")
        alternatives = _normalize_alternatives(list(q.get("alternativas") or []))
        alts_html = ""
        if alternatives:
            li = "".join(
                [
                    f"<li><span class=\"letra\">{chr(ord('A') + i)}.</span><span>{_escape_html(alt)}</span></li>"
                    for i, alt in enumerate(alternatives)
                ]
            )
            alts_html = f"<ul class=\"alternativas\">{li}</ul>"

        q_blocks.append(
            f"""
    <div class="questao">
      <p class="questao-titulo">
        <span class="questao-num">{idx}.</span>
        <span>{enunciado}</span>
      </p>
      {alts_html}
    </div>
""".strip("\n")
        )
    return "\n".join(q_blocks)


def _activity_answer_key_placeholders(questions: list[Any]) -> tuple[str, str]:
    valid = [q for q in questions if isinstance(q, dict)]
    th = "".join([f"          <th>{i}</th>" for i in range(1, len(valid) + 1)])

    answers: list[str] = []
    for q in valid:
        alternatives = _normalize_alternatives(list(q.get("alternativas") or []))
        correct_letter = _resolve_correct_letter(q.get("correta"), alternatives)
        answers.append("" if correct_letter == "-" else correct_letter)

    td = "".join([f"          <td>{_escape_html(a)}</td>" for a in answers])
    return th, td


def _render_activity_template_html(content: dict, letterhead_path: str | None) -> str:
    template = _read_template("activity_template.html")
    discipline = content.get("disciplineName") or content.get("disciplina") or ""
    teacher = content.get("teacherName") or content.get("professorName") or ""
    municipality_name = content.get("municipalityName") or content.get("municipio") or ""
    municipality_state = content.get("municipalityState") or content.get("municipioUf") or ""
    location_line = _build_location_line(municipality_name, municipality_state)

    questions = list(content.get("questions") or [])
    q_html = _activity_questions_to_html(questions)
    th, td = _activity_answer_key_placeholders(questions)

    letterhead_url = _file_to_data_url(letterhead_path) or ""

    return _apply_placeholders(
        template,
        {
            "PAPEL_TIMBRADO_DATA_URL": _escape_html(letterhead_url),
            "MUNICIPIO_UF": _escape_html(location_line),
            "DISCIPLINA": _escape_html(discipline),
            "PROFESSOR": _escape_html(teacher),
            "QUESTOES_HTML": q_html,
            "GABARITO_TH_HTML": th,
            "GABARITO_TD_HTML": td,
        },
    )


def _render_lesson_plan_template_html(content: dict, letterhead_path: str | None) -> str:
    template = _read_template("lesson_plan_template.html")
    title = content.get("titulo") or "Plano de Aula"
    discipline = content.get("disciplineName") or content.get("disciplina") or ""
    municipality_name = content.get("municipalityName") or content.get("municipio") or ""
    municipality_state = content.get("municipalityState") or content.get("municipioUf") or ""
    location_line = _build_location_line(municipality_name, municipality_state)

    objetivos = list(content.get("objetivos") or [])
    conteudo = list(content.get("conteudoProgramatico") or [])
    estrategias = list(content.get("estrategiasEnsino") or [])
    bncc = list(content.get("bncc") or [])
    recursos = list(content.get("recursos") or [])
    referencias = list(content.get("referencias") or [])
    avaliacao = content.get("avaliacao") or "-"

    serie_ano = content.get("serieAno") or "-"
    duracao = content.get("duracao") or "-"

    letterhead_url = _file_to_data_url(letterhead_path) or ""

    return _apply_placeholders(
        template,
        {
            "PAPEL_TIMBRADO_DATA_URL": _escape_html(letterhead_url),
            "MUNICIPIO_UF": _escape_html(location_line),
            "DISCIPLINA": _escape_html(discipline),
            "PLANO_TITULO": _escape_html(title),
            "PLANO_SERIE_ANO": _escape_html(serie_ano),
            "PLANO_DURACAO": _escape_html(duracao),
            "OBJETIVOS_HTML": _render_list_ul(objetivos),
            "CONTEUDO_PROGRAMATICO_HTML": _render_list_ul(conteudo),
            "ESTRATEGIAS_HTML": _render_strategies_ul(estrategias),
            "BNCC_HTML": _render_bncc_ul(bncc),
            "AVALIACAO_HTML": _escape_html(avaliacao),
            "RECURSOS_HTML": _render_list_ul(recursos),
            "REFERENCIAS_HTML": _render_list_ul(referencias),
        },
    )


def _get_image_px_size(path: str) -> tuple[int, int] | None:
    try:
        data = Path(path).read_bytes()
    except Exception:
        return None

    if len(data) >= 24 and data[:8] == b"\x89PNG\r\n\x1a\n":
        try:
            width = int.from_bytes(data[16:20], "big")
            height = int.from_bytes(data[20:24], "big")
            if width > 0 and height > 0:
                return width, height
        except Exception:
            return None

    if len(data) >= 4 and data[:2] == b"\xFF\xD8":
        i = 2
        while i + 4 <= len(data):
            if data[i] != 0xFF:
                i += 1
                continue
            while i < len(data) and data[i] == 0xFF:
                i += 1
            if i >= len(data):
                break
            marker = data[i]
            i += 1
            if marker in (0xD8, 0xD9):
                continue
            if i + 2 > len(data):
                break
            seg_len = int.from_bytes(data[i : i + 2], "big")
            if seg_len < 2 or i + seg_len > len(data):
                break
            if marker in (0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7, 0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF):
                if i + 7 <= len(data):
                    height = int.from_bytes(data[i + 3 : i + 5], "big")
                    width = int.from_bytes(data[i + 5 : i + 7], "big")
                    if width > 0 and height > 0:
                        return width, height
                break
            i += seg_len

    return None


class _LetterheadPDF(FPDF):
    def __init__(self, letterhead_path: str | None, logo_path: str | None, header_height: float) -> None:
        super().__init__()
        self._letterhead_path = letterhead_path
        self._logo_path = logo_path
        self._header_height = header_height

    def header(self) -> None:
        if self._letterhead_path and Path(self._letterhead_path).exists():
            y = self.t_margin
            x = self.l_margin
            w = self.w - self.l_margin - self.r_margin
            size = _get_image_px_size(self._letterhead_path)
            if size:
                px_w, px_h = size
                h_by_width = w * (float(px_h) / float(px_w))
                try:
                    self.image(self._letterhead_path, x=x, y=y, w=w)
                except Exception:
                    return

                used_height = h_by_width
                if h_by_width > _MAX_LETTERHEAD_HEIGHT:
                    overflow = h_by_width - _MAX_LETTERHEAD_HEIGHT
                    try:
                        self.set_fill_color(255, 255, 255)
                        self.rect(0.0, y + _MAX_LETTERHEAD_HEIGHT, self.w, overflow, style="F")
                    except Exception:
                        pass
                    used_height = _MAX_LETTERHEAD_HEIGHT

                self.set_y(y + max(used_height, self._header_height))
                self.set_x(self.l_margin)
                return

            try:
                self.image(self._letterhead_path, x=x, y=y, h=self._header_height)
            except Exception:
                return
            self.set_y(y + self._header_height)
            self.set_x(self.l_margin)
            return

        if self._logo_path and Path(self._logo_path).exists():
            x = self.l_margin
            y = self.t_margin
            try:
                self.image(self._logo_path, x=x, y=y, h=_DEFAULT_LOGO_HEIGHT)
            except Exception:
                return
            self.ln(self._header_height)


def _new_pdf(letterhead_path: str | None, logo_path: str | None) -> FPDF:
    header_height = _DEFAULT_HEADER_HEIGHT if letterhead_path else (_DEFAULT_LOGO_HEIGHT + 8.0 if logo_path else 0.0)
    pdf = _LetterheadPDF(letterhead_path=letterhead_path, logo_path=logo_path, header_height=header_height)
    pdf.set_auto_page_break(auto=True, margin=12)
    return pdf


def _normalize_alternative_text(value: Any) -> str:
    text = "" if value is None else str(value).strip()
    previous = None
    while text and text != previous:
        previous = text
        text = _ALT_PREFIX_RE.sub("", text).strip()
    return text


def _normalize_alternatives(values: List[Any]) -> List[str]:
    normalized: List[str] = []
    for value in values:
        text = _normalize_alternative_text(value)
        if text:
            normalized.append(text)
    return normalized


def _resolve_correct_letter(correct_raw: Any, alternatives: List[str]) -> str:
    correct_text = "" if correct_raw is None else str(correct_raw).strip()
    match = re.match(r"^\s*\(?([A-Da-d])\)?(?:\s*[\)\.\:\-])?\s*$", correct_text)
    if match:
        return match.group(1).upper()

    normalized_correct = _normalize_alternative_text(correct_text)
    for idx, alt in enumerate(alternatives):
        if normalized_correct == alt:
            return chr(ord("A") + idx)

    return "-"


def _write_section(pdf: FPDF, title: str, lines: List[str]) -> None:
    pdf.set_font("Helvetica", "B", 12)
    _safe_multicell(pdf, 8, title)
    pdf.set_font("Helvetica", "", 11)
    if not lines:
        _safe_multicell(pdf, 7, "-")
    else:
        for line in lines:
            _safe_multicell(pdf, 7, f"- {line}")
    pdf.ln(1)


def _write_answer_key_grid(pdf: FPDF, entries: List[str], columns: int = 4) -> None:
    if not entries:
        pdf.set_font("Helvetica", "", 11)
        _safe_multicell(pdf, 7, "Sem questões objetivas para gerar gabarito.")
        return

    col_count = max(1, min(columns, 6))
    row_height = 8
    cell_width = _full_width(pdf) / col_count

    pdf.set_font("Helvetica", "", 12)
    for idx, entry in enumerate(entries):
        if idx % col_count == 0:
            if pdf.get_y() + row_height > pdf.page_break_trigger:
                pdf.add_page()
                pdf.set_font("Helvetica", "B", 14)
                _safe_multicell(pdf, 9, "Gabarito (continuação)")
                pdf.ln(1)
                pdf.set_font("Helvetica", "", 12)
            pdf.set_x(pdf.l_margin)

        pdf.cell(cell_width, row_height, _safe_text(entry), border=1)
        is_last_col = idx % col_count == col_count - 1
        is_last_item = idx == len(entries) - 1
        if is_last_col or is_last_item:
            pdf.ln(row_height)


def _lesson_plan_to_pdf_bytes_fpdf(
    content: dict,
    letterhead_path: str | None = None,
    logo_path: str | None = None,
) -> bytes:
    pdf = _new_pdf(letterhead_path, logo_path)
    pdf.add_page()

    title = _safe_text(content.get("titulo") or "Plano de Aula")
    pdf.set_font("Helvetica", "B", 16)
    _safe_multicell(pdf, 10, title)
    pdf.ln(1)

    pdf.set_font("Helvetica", "", 11)
    _safe_multicell(pdf, 7, f"Duração: {content.get('duracao') or '-'}")
    _safe_multicell(pdf, 7, f"Série/Ano: {content.get('serieAno') or '-'}")
    pdf.ln(1)

    _write_section(pdf, "Objetivos", list(content.get("objetivos") or []))
    _write_section(pdf, "Conteúdo Programático", list(content.get("conteudoProgramatico") or []))
    _write_section(pdf, "Estratégias de Ensino", list(content.get("estrategiasEnsino") or []))
    _write_section(pdf, "BNCC", list(content.get("bncc") or []))

    pdf.set_font("Helvetica", "B", 12)
    _safe_multicell(pdf, 8, "Avaliação")
    pdf.set_font("Helvetica", "", 11)
    _safe_multicell(pdf, 7, content.get("avaliacao") or "-")
    pdf.ln(1)

    _write_section(pdf, "Recursos", list(content.get("recursos") or []))
    _write_section(pdf, "Referências", list(content.get("referencias") or []))

    return bytes(pdf.output(dest="S"))


def lesson_plan_to_pdf_bytes(
    content: dict,
    letterhead_path: str | None = None,
    logo_path: str | None = None,
) -> tuple[bytes, str]:
    try:
        html_content = _render_lesson_plan_template_html(content, letterhead_path=letterhead_path)
        return _render_html_to_pdf_bytes(html_content), "html-playwright"
    except Exception as exc:
        if _allow_fpdf_fallback():
            return (
                _lesson_plan_to_pdf_bytes_fpdf(content, letterhead_path=letterhead_path, logo_path=logo_path),
                "fpdf",
            )
        raise RuntimeError(
            "Falha ao exportar PDF com o template HTML (Playwright). "
            "Para usar o layout antigo (FPDF) defina MATERIAL_PDF_ALLOW_FPDF_FALLBACK=1. "
            "Erro original: "
            f"{type(exc).__name__}: {exc}"
        ) from exc


def _activity_to_pdf_bytes_fpdf(
    content: dict,
    letterhead_path: str | None = None,
    logo_path: str | None = None,
) -> bytes:
    pdf = _new_pdf(letterhead_path, logo_path)
    pdf.add_page()

    title = _safe_text(content.get("title") or "Atividade Avaliativa")
    pdf.set_font("Helvetica", "B", 16)
    _safe_multicell(pdf, 10, title)
    pdf.ln(1)

    pdf.set_font("Helvetica", "B", 12)
    _safe_multicell(pdf, 8, "Objetivo")
    pdf.set_font("Helvetica", "", 11)
    _safe_multicell(pdf, 7, content.get("objective") or "-")
    pdf.ln(1)

    pdf.set_font("Helvetica", "B", 12)
    _safe_multicell(pdf, 8, "Conteúdo")
    pdf.set_font("Helvetica", "", 11)
    _safe_multicell(pdf, 7, content.get("content") or "-")
    pdf.ln(1)

    _write_section(pdf, "Habilidades BNCC", list(content.get("bnccSkills") or []))

    questions = list(content.get("questions") or [])
    answer_key: List[str] = []
    if questions:
        pdf.set_font("Helvetica", "B", 12)
        _safe_multicell(pdf, 8, "Questões")
        for idx, question in enumerate(questions, start=1):
            enunciado = _safe_text(question.get("enunciado") or "")
            pdf.set_font("Helvetica", "B", 11)
            _safe_multicell(pdf, 7, f"{idx}. {enunciado}")

            alternatives = _normalize_alternatives(list(question.get("alternativas") or []))
            pdf.set_font("Helvetica", "", 11)
            for alt_idx, alt in enumerate(alternatives):
                letter = chr(ord("A") + alt_idx)
                _safe_multicell(pdf, 7, f"   {letter}) {alt}")

            correct_letter = _resolve_correct_letter(question.get("correta"), alternatives)
            answer_key.append(f"{idx}) {correct_letter}")
            pdf.ln(1)

    # Keep answer key on a dedicated page for teachers.
    pdf.add_page()
    pdf.set_font("Helvetica", "B", 15)
    _safe_multicell(pdf, 10, "Gabarito")
    pdf.set_font("Helvetica", "", 11)
    pdf.ln(1)
    _write_answer_key_grid(pdf, answer_key, columns=4)

    return bytes(pdf.output(dest="S"))


def activity_to_pdf_bytes(
    content: dict,
    letterhead_path: str | None = None,
    logo_path: str | None = None,
) -> tuple[bytes, str]:
    try:
        html_content = _render_activity_template_html(content, letterhead_path=letterhead_path)
        return _render_html_to_pdf_bytes(html_content), "html-playwright"
    except Exception as exc:
        if _allow_fpdf_fallback():
            return (
                _activity_to_pdf_bytes_fpdf(content, letterhead_path=letterhead_path, logo_path=logo_path),
                "fpdf",
            )
        raise RuntimeError(
            "Falha ao exportar PDF com o template HTML (Playwright). "
            "Para usar o layout antigo (FPDF) defina MATERIAL_PDF_ALLOW_FPDF_FALLBACK=1. "
            "Erro original: "
            f"{type(exc).__name__}: {exc}"
        ) from exc


def letterhead_template_to_pdf_bytes() -> bytes:
    pdf = FPDF()
    pdf.set_auto_page_break(auto=True, margin=12)
    pdf.add_page()

    pdf.set_font("Helvetica", "B", 16)
    _safe_multicell(pdf, 10, "Modelo de papel timbrado")
    pdf.ln(2)

    pdf.set_font("Helvetica", "", 11)
    _safe_multicell(
        pdf,
        6,
        "Use este modelo como referência do espaço do cabeçalho. Exporte seu papel timbrado como PNG/JPG e envie no sistema.",
    )
    pdf.ln(2)

    x = pdf.l_margin
    y = pdf.t_margin + 18.0
    w = pdf.w - pdf.l_margin - pdf.r_margin
    h = _DEFAULT_HEADER_HEIGHT

    pdf.set_draw_color(120, 120, 120)
    pdf.set_fill_color(245, 245, 245)
    pdf.rect(x=x, y=y, w=w, h=h, style="DF")

    pdf.set_xy(x, y + 6.0)
    pdf.set_font("Helvetica", "B", 12)
    pdf.cell(w=w, h=8.0, txt=_safe_text("ÁREA DO PAPEL TIMBRADO (cabeçalho)"), align="C")

    pdf.set_xy(x, y + 14.0)
    pdf.set_font("Helvetica", "", 10)
    pdf.multi_cell(w, 5.0, _safe_text("Dica: mantenha o fundo branco e evite elementos muito próximos das bordas."), align="C")

    pdf.set_y(y + h + 10.0)
    pdf.set_font("Helvetica", "B", 12)
    _safe_multicell(pdf, 8, "Conteúdo do documento (exemplo)")
    pdf.set_font("Helvetica", "", 11)
    _safe_multicell(pdf, 7, "O texto do documento começa abaixo do cabeçalho.")
    _safe_multicell(pdf, 7, "Se o papel timbrado estiver configurado, ele será aplicado no topo de todas as páginas.")

    return bytes(pdf.output(dest="S"))
