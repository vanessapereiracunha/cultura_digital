from __future__ import annotations

import asyncio
from io import BytesIO
from pathlib import Path
import re
import sys
from typing import Optional


def _patch_reveal_html_for_export(reveal_html: str) -> str:
    if not isinstance(reveal_html, str) or not reveal_html.strip():
        return ""

    patched = reveal_html
    patched = re.sub(
        r"\bconst\s+deck\s*=\s*new\s+Reveal\s*\(",
        "window.__revealDeck = new Reveal(",
        patched,
        count=1,
    )
    patched = re.sub(
        r"\blet\s+deck\s*=\s*new\s+Reveal\s*\(",
        "window.__revealDeck = new Reveal(",
        patched,
        count=1,
    )
    patched = re.sub(
        r"\bvar\s+deck\s*=\s*new\s+Reveal\s*\(",
        "window.__revealDeck = new Reveal(",
        patched,
        count=1,
    )
    if "window.__revealDeck" in patched and "deck.initialize" in patched:
        patched = patched.replace("deck.initialize()", "window.__revealDeck.initialize()", 1)
    if "window.__revealDeck" in patched and "deck.initialize(" in patched:
        patched = patched.replace("deck.initialize(", "window.__revealDeck.initialize(", 1)
    return patched


def _render_reveal_background_pngs(
    *,
    reveal_html: str,
    slide_count: int,
    width: int = 1920,
    height: int = 1080,
    device_scale_factor: float = 1.0,
) -> list[Path]:
    if sys.platform == "win32":
        try:
            asyncio.set_event_loop_policy(asyncio.WindowsProactorEventLoopPolicy())
        except Exception:
            pass

    try:
        from playwright.sync_api import sync_playwright
    except Exception as exc:
        raise RuntimeError("Dependência playwright não está instalada") from exc

    patched_html = _patch_reveal_html_for_export(reveal_html)
    if not patched_html:
        raise RuntimeError("HTML inválido")

    tmp_root = Path("output") / "slides" / "tmp_pptx_bg"
    tmp_root.mkdir(parents=True, exist_ok=True)
    tmp_dir = tmp_root / f"bg_{abs(hash(patched_html))}"
    if tmp_dir.exists():
        for p in tmp_dir.glob("*.png"):
            try:
                p.unlink(missing_ok=True)
            except Exception:
                pass
    tmp_dir.mkdir(parents=True, exist_ok=True)

    css_hide_text = """
.reveal .slide-card .text {
  visibility: hidden !important;
}
.reveal .slide-card .text * {
  visibility: hidden !important;
}
""".strip()

    png_paths: list[Path] = []
    with sync_playwright() as p:
        browser = p.chromium.launch()
        context = browser.new_context(
            viewport={"width": int(width), "height": int(height)},
            device_scale_factor=device_scale_factor,
        )
        page = context.new_page()
        page.set_content(patched_html, wait_until="domcontentloaded")
        try:
            page.wait_for_load_state("networkidle", timeout=120000)
        except Exception:
            pass
        page.emulate_media(media="screen")
        page.add_style_tag(content=css_hide_text)
        page.evaluate("() => (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve()")
        page.wait_for_selector(".reveal .slide-card", timeout=120000)
        try:
            page.wait_for_selector(".reveal .visual-svg", timeout=5000)
        except Exception:
            pass
        page.wait_for_timeout(500)

        page.wait_for_selector(".reveal", timeout=120000)
        page.wait_for_function(
            "() => !!document.querySelector('.reveal .slides') && document.querySelectorAll('.reveal .slides > section').length > 0",
            timeout=120000,
        )
        page.wait_for_function(
            "() => !!window.__revealDeck && typeof window.__revealDeck.slide === 'function'",
            timeout=120000,
        )
        try:
            page.wait_for_function(
                "() => !!document.querySelector('.reveal') && document.querySelector('.reveal').classList.contains('ready')",
                timeout=120000,
            )
        except Exception:
            pass

        total = slide_count if isinstance(slide_count, int) and slide_count > 0 else 1
        for idx in range(total):
            page.evaluate(
                "(i) => { try { window.__revealDeck.slide(i); } catch (e) { window.location.hash = '#/' + i; } }",
                arg=idx,
            )
            page.wait_for_function(
                "(i) => { const s = document.querySelectorAll('.reveal .slides > section')[i]; return !!s && s.classList.contains('present'); }",
                arg=idx,
                timeout=60000,
            )
            try:
                page.wait_for_selector(".reveal section.present .visual-frame", timeout=60000)
            except Exception:
                pass
            try:
                page.wait_for_selector(".reveal section.present .visual-svg", timeout=60000)
            except Exception:
                pass
            page.wait_for_timeout(400)
            out = tmp_dir / f"{idx:03d}.png"
            page.screenshot(path=str(out), full_page=False)
            png_paths.append(out)

        context.close()
        browser.close()

    return png_paths


def slides_deck_to_pptx_bytes(deck: dict, template_path: Optional[str] = None, reveal_html: str | None = None) -> bytes:
    try:
        from pptx import Presentation
        from pptx.util import Inches, Pt
        from pptx.enum.shapes import PP_PLACEHOLDER as PH
        from pptx.enum.shapes import MSO_SHAPE
        from pptx.dml.color import RGBColor
        from pptx.enum.text import MSO_AUTO_SIZE
        from pptx.enum.text import MSO_ANCHOR
        from pptx.enum.text import PP_ALIGN
    except Exception as exc:
        raise RuntimeError("Exportação PPTX requer a dependência python-pptx instalada") from exc

    use_template = False
    prs: Presentation
    if template_path and Path(template_path).is_file():
        prs = Presentation(template_path)
        use_template = True
    else:
        prs = Presentation()
        prs.slide_width = Inches(13.333)
        prs.slide_height = Inches(7.5)

    slides = deck.get("slides")
    if not isinstance(slides, list):
        slides = []

    def find_layout(name: str):
        for layout in prs.slide_layouts:
            try:
                if getattr(layout, "name", "") == name:
                    return layout
            except Exception:
                continue
        return None

    layout_cover = find_layout("Capa")
    layout_left = find_layout("Conteúdo Esquerda")
    layout_right = find_layout("Conteúdo Direita")
    title_only_layout = prs.slide_layouts[5] if len(prs.slide_layouts) > 5 else prs.slide_layouts[0]
    blank_layout = prs.slide_layouts[6] if len(prs.slide_layouts) > 6 else prs.slide_layouts[0]

    bg_pngs: list[Path] | None = None
    if not use_template:
        try:
            bg_pngs = _render_reveal_background_pngs(
                reveal_html=reveal_html or "",
                slide_count=len(slides) + 1,
                width=1920,
                height=1080,
                device_scale_factor=1.0,
            )
        except Exception:
            bg_pngs = None

    def add_background_if_any(slide_index: int, sld):
        if not bg_pngs:
            return
        if slide_index < 0 or slide_index >= len(bg_pngs):
            return
        try:
            sld.shapes.add_picture(str(bg_pngs[slide_index]), 0, 0, width=prs.slide_width, height=prs.slide_height)
        except Exception:
            return

    deck_title = str(deck.get("title") or "Slides").strip()
    if use_template and layout_cover:
        cover = prs.slides.add_slide(layout_cover)
        for shape in cover.shapes:
            if getattr(shape, "is_placeholder", False):
                pht = shape.placeholder_format.type
                if pht == PH.TITLE:
                    shape.text = deck_title
                elif isinstance(shape.name, str) and shape.name.lower() in ("meta", "subtitle", "meta_ph", "subtitle_ph"):
                    shape.text = ""
                elif isinstance(shape.name, str) and "counter" in shape.name.lower():
                    try:
                        shape.text = f"1/{len(slides)+1}"
                    except Exception:
                        pass
    elif use_template:
        cover = prs.slides.add_slide(title_only_layout)
        if cover.shapes.title:
            cover.shapes.title.text = deck_title
    else:
        cover = prs.slides.add_slide(blank_layout)
        add_background_if_any(0, cover)
        if not bg_pngs:
            try:
                cover.background.fill.solid()
                cover.background.fill.fore_color.rgb = RGBColor(235, 246, 255)
            except Exception:
                pass
        title_box = cover.shapes.add_textbox(Inches(1.5), Inches(2.1), Inches(10.333), Inches(1.8))
        try:
            tf = title_box.text_frame
            tf.clear()
            tf.word_wrap = True
            tf.auto_size = MSO_AUTO_SIZE.TEXT_TO_FIT_SHAPE
            p = tf.paragraphs[0]
            p.text = deck_title
            p.font.size = Pt(54)
            p.font.bold = True
            p.alignment = PP_ALIGN.CENTER
        except Exception:
            pass
        subtitle_box = cover.shapes.add_textbox(Inches(1.5), Inches(4.1), Inches(10.333), Inches(0.7))
        try:
            tf2 = subtitle_box.text_frame
            tf2.clear()
            tf2.word_wrap = True
            p2 = tf2.paragraphs[0]
            p2.text = "Para explicar o conteúdo, com exemplos e perguntas rápidas."
            p2.font.size = Pt(20)
            p2.alignment = PP_ALIGN.CENTER
        except Exception:
            pass

    for slide in slides:
        if not isinstance(slide, dict):
            continue

        use_right = (len(prs.slides) % 2 == 0)
        if use_template:
            layout = layout_right if use_right and layout_right else (layout_left if layout_left else title_only_layout)
        else:
            layout = blank_layout
        sld = prs.slides.add_slide(layout)

        title_text = str(slide.get("title") or "").strip()
        bullets = slide.get("bullets")
        bullet_lines = [str(b).strip() for b in bullets if isinstance(b, (str, int, float)) and str(b).strip()] if isinstance(bullets, list) else []
        note_text = str(slide.get("note") or "").strip()

        def fill_placeholders():
            body_filled = False
            for shape in sld.shapes:
                if getattr(shape, "is_placeholder", False):
                    pht = shape.placeholder_format.type
                    if pht == PH.TITLE:
                        shape.text = title_text
                    elif pht in (PH.BODY, PH.TEXT):
                        tf = shape.text_frame
                        tf.clear()
                        if bullet_lines:
                            for idx, line in enumerate(bullet_lines[:12]):
                                p = tf.paragraphs[0] if idx == 0 else tf.add_paragraph()
                                p.text = line
                                p.level = 0
                                try:
                                    p.font.size = Pt(24)
                                except Exception:
                                    pass
                        else:
                            tf.text = ""
                        body_filled = True
                    elif isinstance(shape.name, str) and shape.name.lower() in ("subtitle", "note", "subtitle_ph", "note_ph"):
                        shape.text = note_text
                    elif isinstance(shape.name, str) and "counter" in shape.name.lower():
                        try:
                            total = len(slides) + 1
                            index = len(prs.slides)
                            shape.text = f"{index}/{total}"
                        except Exception:
                            pass
            return body_filled

        filled = False
        if use_template:
            filled = fill_placeholders()

        if not filled:
            if not use_template:
                slide_index = len(prs.slides) - 1
                add_background_if_any(slide_index, sld)

            has_bg = (not use_template) and bool(bg_pngs)
            slide_w = prs.slide_width
            slide_h = prs.slide_height

            if not has_bg:
                base_bg = sld.background
                try:
                    base_bg.fill.solid()
                    base_bg.fill.fore_color.rgb = RGBColor(235, 246, 255)
                except Exception:
                    pass
                top_bar = sld.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, slide_w, Inches(0.13))
                top_bar.fill.solid()
                try:
                    top_bar.fill.fore_color.rgb = RGBColor(37, 99, 235)
                except Exception:
                    pass

                chip_h = Inches(0.4)
                chip_top = Inches(0.22)
                cnt_w = Inches(1.0)
                chip_w = Inches(2.0)
                gap = Inches(0.18)
                chip_left = slide_w - chip_w - Inches(0.5)
                cnt_left = chip_left - cnt_w - gap

                counter = sld.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, cnt_left, chip_top, cnt_w, chip_h)
                counter.fill.solid()
                counter.fill.fore_color.rgb = RGBColor(255, 255, 255)
                counter.line.color.rgb = RGBColor(200, 208, 219)
                try:
                    total = len(slides) + 1
                    index = len(prs.slides)
                    tfc = counter.text_frame
                    tfc.clear()
                    tfc.word_wrap = False
                    p0 = tfc.paragraphs[0]
                    p0.text = f"{index}/{total}"
                    p0.font.size = Pt(12)
                    p0.font.bold = True
                    p0.alignment = PP_ALIGN.CENTER
                except Exception:
                    pass

                chip = sld.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, chip_left, chip_top, chip_w, chip_h)
                chip.fill.solid()
                chip.fill.fore_color.rgb = RGBColor(255, 255, 255)
                chip.line.color.rgb = RGBColor(200, 208, 219)
                try:
                    tfchip = chip.text_frame
                    tfchip.clear()
                    tfchip.word_wrap = False
                    p0 = tfchip.paragraphs[0]
                    p0.text = "Cultura Digital"
                    p0.font.size = Pt(12)
                    p0.font.bold = True
                    p0.alignment = PP_ALIGN.CENTER
                except Exception:
                    pass

                visual_card_w = Inches(5.05)
                visual_card_h = Inches(5.05)
                outer_margin = Inches(1.111)
                visual_left = outer_margin if use_right else Inches(slide_w.inches - outer_margin.inches - visual_card_w.inches)
                visual_top = Inches(1.55)
                card = sld.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, visual_left, visual_top, visual_card_w, visual_card_h)
                try:
                    card.fill.solid()
                    card.fill.fore_color.rgb = RGBColor(56, 189, 248)
                    card.line.color.rgb = RGBColor(210, 225, 240)
                except Exception:
                    pass
                inner = sld.shapes.add_shape(
                    MSO_SHAPE.ROUNDED_RECTANGLE,
                    Inches(visual_left.inches + 0.45),
                    Inches(visual_top.inches + 0.55),
                    Inches(visual_card_w.inches - 0.9),
                    Inches(0.55),
                )
                try:
                    inner.fill.solid()
                    inner.fill.fore_color.rgb = RGBColor(191, 233, 255)
                    inner.line.fill.background()
                except Exception:
                    pass
                inner2 = sld.shapes.add_shape(
                    MSO_SHAPE.ROUNDED_RECTANGLE,
                    Inches(visual_left.inches + 0.45),
                    Inches(visual_top.inches + 1.35),
                    Inches(visual_card_w.inches - 1.65),
                    Inches(0.45),
                )
                try:
                    inner2.fill.solid()
                    inner2.fill.fore_color.rgb = RGBColor(191, 233, 255)
                    inner2.line.fill.background()
                except Exception:
                    pass
                inner3 = sld.shapes.add_shape(
                    MSO_SHAPE.ROUNDED_RECTANGLE,
                    Inches(visual_left.inches + 0.45),
                    Inches(visual_top.inches + 2.05),
                    Inches(visual_card_w.inches - 2.25),
                    Inches(0.45),
                )
                try:
                    inner3.fill.solid()
                    inner3.fill.fore_color.rgb = RGBColor(191, 233, 255)
                    inner3.line.fill.background()
                except Exception:
                    pass
                label = sld.shapes.add_textbox(Inches(visual_left.inches), Inches(visual_top.inches + visual_card_h.inches - 0.75), visual_card_w, Inches(0.5))
                try:
                    tf = label.text_frame
                    tf.clear()
                    tf.word_wrap = False
                    tf.auto_size = MSO_AUTO_SIZE.NONE
                    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
                    p = tf.paragraphs[0]
                    p.text = "Conteúdo"
                    p.alignment = PP_ALIGN.CENTER
                    p.font.size = Pt(18)
                    p.font.bold = True
                    p.font.color.rgb = RGBColor(15, 23, 42)
                except Exception:
                    pass

            if has_bg:
                outer_margin = Inches(1.1)
                gap_in = Inches(0.6)
                visual_w = Inches(5.05)
                if not use_right:
                    text_left = outer_margin
                    visual_left = Inches(slide_w.inches - outer_margin.inches - visual_w.inches)
                    text_w = Inches(visual_left.inches - gap_in.inches - text_left.inches)
                else:
                    visual_left = outer_margin
                    text_left = Inches(visual_left.inches + visual_w.inches + gap_in.inches)
                    text_w = Inches(slide_w.inches - outer_margin.inches - text_left.inches)
                text_top = Inches(1.18)
            else:
                content_w = Inches(11.111)
                content_left = Inches(1.111)
                gap_in = Inches(0.486)
                col_total = content_w
                ratio_text = 0.54
                ratio_visual = 1.0 - ratio_text
                text_w = Inches((col_total.inches - gap_in.inches) * ratio_text)
                visual_w = Inches((col_total.inches - gap_in.inches) * ratio_visual)
                if not use_right:
                    text_left = content_left
                    visual_left = Inches(content_left.inches + text_w.inches + gap_in.inches)
                else:
                    visual_left = content_left
                    text_left = Inches(content_left.inches + visual_w.inches + gap_in.inches)
                text_top = Inches(1.35)

            title_len = len(title_text)
            if has_bg:
                title_box_h = Inches(2.1 if title_len >= 65 else (1.85 if title_len >= 45 else 1.6))
            else:
                title_box_h = Inches(1.75 if title_len >= 45 else 1.5)
            title_box = sld.shapes.add_textbox(text_left, text_top, text_w, title_box_h)
            try:
                tft = title_box.text_frame
                tft.clear()
                tft.word_wrap = True
                tft.auto_size = MSO_AUTO_SIZE.TEXT_TO_FIT_SHAPE
                tft.vertical_anchor = MSO_ANCHOR.TOP
                p = tft.paragraphs[0]
                p.text = title_text
                p.font.size = Pt(19 if has_bg else 34)
                p.font.bold = True
                p.alignment = PP_ALIGN.CENTER
                p.font.name = "Arial"
                try:
                    p.space_before = Pt(0)
                    p.space_after = Pt(0)
                    p.line_spacing = 1.0
                except Exception:
                    pass
            except Exception:
                pass

            current_top = Inches(text_top.inches + title_box_h.inches + (0.12 if has_bg else 0.10))
            if note_text:
                note_box_h = Inches(0.6 if has_bg else 0.85)
                note_box = sld.shapes.add_textbox(text_left, current_top, text_w, note_box_h)
                try:
                    tfn = note_box.text_frame
                    tfn.clear()
                    tfn.word_wrap = True
                    tfn.auto_size = MSO_AUTO_SIZE.TEXT_TO_FIT_SHAPE
                    tfn.vertical_anchor = MSO_ANCHOR.TOP
                    q = tfn.paragraphs[0]
                    q.text = note_text
                    q.font.size = Pt(9 if has_bg else 12)
                    q.alignment = PP_ALIGN.CENTER
                    q.font.name = "Arial"
                    try:
                        q.space_before = Pt(0)
                        q.space_after = Pt(0)
                        q.line_spacing = 1.0
                    except Exception:
                        pass
                except Exception:
                    pass
                current_top = Inches(current_top.inches + note_box_h.inches + (0.06 if has_bg else 0.10))

            bullet_gap = Inches(0.22)
            max_bullets = 3

            def soft_wrap(text: str, max_chars: int) -> str:
                raw = " ".join(str(text).split())
                if not raw:
                    return ""
                if len(raw) <= max_chars:
                    return raw
                words = raw.split(" ")
                lines: list[str] = []
                current: list[str] = []
                current_len = 0
                for w in words:
                    if not current:
                        current = [w]
                        current_len = len(w)
                        continue
                    next_len = current_len + 1 + len(w)
                    if next_len <= max_chars:
                        current.append(w)
                        current_len = next_len
                        continue
                    lines.append(" ".join(current))
                    current = [w]
                    current_len = len(w)
                if current:
                    lines.append(" ".join(current))
                return "\n".join(lines)

            bullet_specs: list[tuple[str, float, int]] = []
            for line in bullet_lines[:max_bullets]:
                wrapped = soft_wrap(line, 58)
                lines_count = max(1, wrapped.count("\n") + 1)
                if lines_count >= 4:
                    bullet_h = 1.38
                    font_pt = 11
                elif lines_count == 3:
                    bullet_h = 1.22
                    font_pt = 12
                elif lines_count == 2:
                    bullet_h = 1.05
                    font_pt = 13
                else:
                    bullet_h = 0.85
                    font_pt = 14
                bullet_specs.append((wrapped, bullet_h, font_pt))

            if bullet_specs:
                bottom_margin = 0.25
                available_h = max(0.1, float(slide_h.inches) - bottom_margin - float(current_top.inches))
                gaps_count = max(0, len(bullet_specs) - 1)
                base_gap = float(bullet_gap.inches)
                required_no_gap = sum(h for _, h, _ in bullet_specs)
                required_h = required_no_gap + base_gap * gaps_count

                if required_h > available_h:
                    gap_scaled = min(0.14, base_gap)
                    available_for_boxes = max(0.1, available_h - gap_scaled * gaps_count)
                    heights_scale = max(0.9, available_for_boxes / max(0.1, required_no_gap))
                else:
                    gap_scaled = base_gap
                    heights_scale = 1.0

                for wrapped, base_h, base_font in bullet_specs:
                    bullet_box_h = Inches(base_h * heights_scale)
                    font_pt = base_font

                    bg = sld.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, text_left, current_top, text_w, bullet_box_h)
                    try:
                        bg.fill.solid()
                        bg.fill.fore_color.rgb = RGBColor(255, 255, 255)
                        bg.line.color.rgb = RGBColor(220, 226, 235)
                    except Exception:
                        pass

                    dot = sld.shapes.add_shape(
                        MSO_SHAPE.ROUNDED_RECTANGLE,
                        Inches(text_left.inches + 0.18),
                        Inches(current_top.inches + (bullet_box_h.inches - 0.14) / 2),
                        Inches(0.14),
                        Inches(0.14),
                    )
                    try:
                        dot.fill.solid()
                        dot.fill.fore_color.rgb = RGBColor(37, 99, 235)
                        dot.line.fill.background()
                    except Exception:
                        pass

                    try:
                        tx = sld.shapes.add_textbox(text_left, current_top, text_w, bullet_box_h)
                        try:
                            tx.fill.background()
                            tx.line.fill.background()
                        except Exception:
                            pass
                        tfx = tx.text_frame
                        tfx.clear()
                        tfx.word_wrap = True
                        tfx.auto_size = MSO_AUTO_SIZE.NONE
                        tfx.vertical_anchor = MSO_ANCHOR.TOP
                        try:
                            tfx.margin_left = Inches(0.54)
                            tfx.margin_right = Inches(0.16)
                            tfx.margin_top = Inches(0.07)
                            tfx.margin_bottom = Inches(0.10)
                        except Exception:
                            pass
                        pp = tfx.paragraphs[0]
                        pp.text = wrapped
                        pp.font.size = Pt(font_pt)
                        pp.font.name = "Arial"
                        pp.alignment = PP_ALIGN.LEFT
                        try:
                            pp.font.color.rgb = RGBColor(15, 23, 42)
                        except Exception:
                            pass
                        try:
                            pp.space_before = Pt(0)
                            pp.space_after = Pt(0)
                            pp.line_spacing = 1.0
                        except Exception:
                            pass
                    except Exception:
                        pass

                    current_top = Inches(current_top.inches + bullet_box_h.inches + gap_scaled)

    out = BytesIO()
    prs.save(out)

    if bg_pngs:
        for p in bg_pngs:
            try:
                p.unlink(missing_ok=True)
            except Exception:
                pass
        try:
            bg_dir = bg_pngs[0].parent if bg_pngs else None
            if bg_dir:
                bg_dir.rmdir()
        except Exception:
            pass

    return out.getvalue()


def reveal_html_to_pptx_bytes(
    *,
    reveal_html: str,
    width: int = 1920,
    height: int = 1080,
    device_scale_factor: float = 1.0,
) -> bytes:
    if sys.platform == "win32":
        try:
            asyncio.set_event_loop_policy(asyncio.WindowsProactorEventLoopPolicy())
        except Exception:
            pass

    try:
        from playwright.sync_api import sync_playwright
    except Exception as exc:
        raise RuntimeError("Dependência playwright não está instalada") from exc

    try:
        from pptx import Presentation
        from pptx.util import Inches
    except Exception as exc:
        raise RuntimeError("Exportação PPTX requer a dependência python-pptx instalada") from exc

    tmp_root = Path("output") / "slides" / "tmp_pptx_render"
    tmp_root.mkdir(parents=True, exist_ok=True)
    tmp_dir = tmp_root / f"deck_{abs(hash(reveal_html))}"
    if tmp_dir.exists():
        for p in tmp_dir.glob("*.png"):
            try:
                p.unlink(missing_ok=True)
            except Exception:
                pass
    tmp_dir.mkdir(parents=True, exist_ok=True)

    png_paths: list[Path] = []

    patched_html = reveal_html
    if isinstance(reveal_html, str) and reveal_html.strip():
        patched_html = re.sub(
            r"\bconst\s+deck\s*=\s*new\s+Reveal\s*\(",
            "window.__revealDeck = new Reveal(",
            reveal_html,
            count=1,
        )
        patched_html = re.sub(
            r"\blet\s+deck\s*=\s*new\s+Reveal\s*\(",
            "window.__revealDeck = new Reveal(",
            patched_html,
            count=1,
        )
        patched_html = re.sub(
            r"\bvar\s+deck\s*=\s*new\s+Reveal\s*\(",
            "window.__revealDeck = new Reveal(",
            patched_html,
            count=1,
        )
        if "window.__revealDeck" in patched_html and "deck.initialize" in patched_html:
            patched_html = patched_html.replace("deck.initialize()", "window.__revealDeck.initialize()", 1)
        if "window.__revealDeck" in patched_html and "deck.initialize(" in patched_html:
            patched_html = patched_html.replace("deck.initialize(", "window.__revealDeck.initialize(", 1)

    with sync_playwright() as p:
        browser = p.chromium.launch()
        context = browser.new_context(
            viewport={"width": int(width), "height": int(height)},
            device_scale_factor=device_scale_factor,
        )
        page = context.new_page()
        page.set_content(patched_html, wait_until="domcontentloaded")

        page.emulate_media(media="screen")
        page.evaluate("() => (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve()")
        page.wait_for_timeout(250)
        page.wait_for_selector(".reveal", timeout=120000)
        page.wait_for_function(
            "() => !!document.querySelector('.reveal .slides') && document.querySelectorAll('.reveal .slides > section').length > 0",
            timeout=120000,
        )
        page.wait_for_function(
            "() => !!window.__revealDeck && typeof window.__revealDeck.slide === 'function'",
            timeout=120000,
        )

        total = page.evaluate(
            "() => (window.__revealDeck && typeof window.__revealDeck.getTotalSlides === 'function') ? window.__revealDeck.getTotalSlides() : document.querySelectorAll('.reveal .slides > section').length"
        )
        if not isinstance(total, int) or total <= 0:
            total = 1

        for idx in range(total):
            page.evaluate(
                "(i) => { try { window.__revealDeck.slide(i); } catch (e) { window.location.hash = '#/' + i; } }",
                arg=idx,
            )
            page.wait_for_function(
                "(i) => { const s = document.querySelectorAll('.reveal .slides > section')[i]; return !!s && s.classList.contains('present'); }",
                arg=idx,
                timeout=60000,
            )
            page.wait_for_timeout(250)
            out = tmp_dir / f"{idx:03d}.png"
            page.screenshot(path=str(out), full_page=False)
            png_paths.append(out)

        context.close()
        browser.close()

    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)

    blank_layout = prs.slide_layouts[6] if len(prs.slide_layouts) > 6 else prs.slide_layouts[0]
    for png in png_paths:
        sld = prs.slides.add_slide(blank_layout)
        sld.shapes.add_picture(str(png), 0, 0, width=prs.slide_width, height=prs.slide_height)

    out = BytesIO()
    prs.save(out)

    for png in png_paths:
        try:
            png.unlink(missing_ok=True)
        except Exception:
            pass
    try:
        tmp_dir.rmdir()
    except Exception:
        pass

    return out.getvalue()


async def reveal_html_to_pptx_bytes_async(
    *,
    reveal_html: str,
    width: int = 1920,
    height: int = 1080,
    device_scale_factor: float = 1.0,
) -> bytes:
    return await asyncio.to_thread(
        reveal_html_to_pptx_bytes,
        reveal_html=reveal_html,
        width=width,
        height=height,
        device_scale_factor=device_scale_factor,
    )
