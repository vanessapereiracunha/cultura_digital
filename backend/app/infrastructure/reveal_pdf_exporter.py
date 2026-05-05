from __future__ import annotations

import asyncio
import re
import sys
from pathlib import Path


def _safe_int(value: int, default: int) -> int:
    try:
        return int(value)
    except Exception:
        return default


def _ensure_playwright_subprocess_support() -> None:
    if sys.platform != "win32":
        return
    try:
        asyncio.set_event_loop_policy(asyncio.WindowsProactorEventLoopPolicy())
    except Exception:
        return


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


def render_reveal_deck_to_pdf(
    *,
    reveal_html: str,
    pdf_path: Path,
    width: int = 1920,
    height: int = 1080,
    device_scale_factor: float = 1.0,
) -> None:
    _ensure_playwright_subprocess_support()
    try:
        from playwright.sync_api import sync_playwright
    except Exception as exc:
        raise RuntimeError("Dependência playwright não está instalada") from exc

    width = _safe_int(width, 1920)
    height = _safe_int(height, 1080)
    if width < 800:
        width = 1920
    if height < 600:
        height = 1080

    png_paths: list[Path] = []
    tmp_dir = pdf_path.parent / (pdf_path.stem + ".reveal_slides")
    tmp_dir.mkdir(parents=True, exist_ok=True)

    patched_html = _patch_reveal_html_for_export(reveal_html)
    if not patched_html:
        raise RuntimeError("HTML vazio")

    with sync_playwright() as p:
        browser = p.chromium.launch()
        context = browser.new_context(
            viewport={"width": width, "height": height},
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

    from fpdf import FPDF

    slide_w_mm = 13.333 * 25.4
    slide_h_mm = 7.5 * 25.4
    pdf = FPDF(unit="mm", format=(slide_w_mm, slide_h_mm))
    pdf.set_auto_page_break(auto=False, margin=0)
    for png in png_paths:
        pdf.add_page()
        pdf.image(str(png), x=0, y=0, w=pdf.w, h=pdf.h)
    pdf.output(str(pdf_path))

    for png in png_paths:
        try:
            png.unlink(missing_ok=True)
        except Exception:
            pass
    try:
        tmp_dir.rmdir()
    except Exception:
        pass


async def render_reveal_deck_to_pdf_async(
    *,
    reveal_html: str,
    pdf_path: Path,
    width: int = 1920,
    height: int = 1080,
    device_scale_factor: float = 1.0,
) -> None:
    await asyncio.to_thread(
        render_reveal_deck_to_pdf,
        reveal_html=reveal_html,
        pdf_path=pdf_path,
        width=width,
        height=height,
        device_scale_factor=device_scale_factor,
    )
