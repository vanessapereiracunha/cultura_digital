from __future__ import annotations


def _escape_html(value: str) -> str:
    return (
        (value or "")
        .replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace('"', "&quot;")
        .replace("'", "&#039;")
    )


def _to_rgb_triplet(hex_color: str) -> str:
    clean = (hex_color or "").replace("#", "").strip()
    if len(clean) == 3:
        clean = "".join([c + c for c in clean])
    if len(clean) != 6:
        return "37,99,235"
    try:
        r = int(clean[0:2], 16)
        g = int(clean[2:4], 16)
        b = int(clean[4:6], 16)
        return f"{r},{g},{b}"
    except Exception:
        return "37,99,235"


def _build_visual_svg_rect(label: str, colors: tuple[str, str, str]) -> str:
    safe_label = _escape_html(label)
    a, b, c = colors
    return f"""
<svg class="visual-svg" viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="{safe_label}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="{a}" stop-opacity="0.85" />
      <stop offset="0.55" stop-color="{b}" stop-opacity="0.75" />
      <stop offset="1" stop-color="{c}" stop-opacity="0.7" />
    </linearGradient>
  </defs>
  <rect x="34" y="34" width="532" height="532" rx="46" fill="url(#g)" />
  <rect x="74" y="98" width="452" height="58" rx="18" fill="rgba(255,255,255,0.55)" />
  <rect x="74" y="184" width="322" height="42" rx="14" fill="rgba(255,255,255,0.45)" />
  <rect x="74" y="244" width="404" height="42" rx="14" fill="rgba(255,255,255,0.35)" />
  <rect x="74" y="304" width="280" height="42" rx="14" fill="rgba(255,255,255,0.28)" />
  <text x="300" y="520" text-anchor="middle" font-size="34" font-weight="800" fill="rgba(15,23,42,0.75)">{safe_label}</text>
</svg>
""".strip()


def _build_bullets(items: list[str]) -> str:
    li = "".join([f"<li>{_escape_html(x)}</li>" for x in items])
    return f'<ul class="bullets">{li}</ul>'


def build_reveal_html_deck(
    *,
    deck: dict,
    disciplina: str,
    serie_ano: str,
    unidade_nome: str,
    theme: str = "white",
) -> str:
    deck_title = (deck.get("title") or unidade_nome or "Slides").strip() if isinstance(deck, dict) else "Slides"
    meta = f"{disciplina} • {serie_ano}"
    safe_title = _escape_html(deck_title)
    safe_meta = _escape_html(meta)

    colors = ("#2563eb", "#0ea5e9", "#06b6d4")
    visual_svg = _build_visual_svg_rect("Conteúdo", colors)

    slides_raw = deck.get("slides") if isinstance(deck, dict) else None
    slides = slides_raw if isinstance(slides_raw, list) else []

    sections: list[str] = []
    total = len(slides) + 1
    accent, accent2, accent3 = colors
    style_vars = (
        f"--accent:{accent};--accent2:{accent2};--accent3:{accent3};"
        f"--accent-rgb:{_to_rgb_triplet(accent)};--accent2-rgb:{_to_rgb_triplet(accent2)};--accent3-rgb:{_to_rgb_triplet(accent3)};"
    )

    sections.append(
        f"""
<section>
  <div class="slide-card edu cover" style="{style_vars}">
    <div class="topline"></div>
    <div class="corner">
      <div class="chip">Cultura Digital</div>
      <div class="counter">1/{total}</div>
    </div>
    <div class="layout">
      <div class="text">
        <h2>{safe_title}</h2>
        <p class="meta">{safe_meta}</p>
        <p class="subtitle">Para explicar o conteúdo, com exemplos e perguntas rápidas.</p>
      </div>
    </div>
  </div>
</section>
""".strip()
    )

    for idx, slide in enumerate(slides, start=1):
        if not isinstance(slide, dict):
            continue
        slide_title = _escape_html(str(slide.get("title") or f"Slide {idx}").strip())
        bullets_raw = slide.get("bullets")
        bullets = bullets_raw if isinstance(bullets_raw, list) else []
        bullets = [str(b).strip() for b in bullets if isinstance(b, (str, int, float)) and str(b).strip()]
        note_raw = slide.get("note")
        note = note_raw.strip() if isinstance(note_raw, str) else ""
        note_html = f'<p class="subtitle">{_escape_html(note)}</p>' if note else ""
        bullets_html = _build_bullets(bullets) if bullets else ""
        is_reverse = idx % 2 == 0
        visual = f'<div class="visual-frame">{visual_svg}</div>'
        sections.append(
            f"""
<section>
  <div class="slide-card edu" style="{style_vars}">
    <div class="topline"></div>
    <div class="corner">
      <div class="chip">{safe_meta}</div>
      <div class="counter">{idx+1}/{total}</div>
    </div>
    <div class="layout {'reverse' if is_reverse else ''}">
      <div class="text">
        <h2>{slide_title}</h2>
        {note_html}
        {bullets_html}
      </div>
      <div class="visual">{visual}</div>
    </div>
  </div>
</section>
""".strip()
        )

    return f"""
<!doctype html>
<html lang="pt-br">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{safe_title}</title>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/reveal.js@4/dist/reveal.css">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/reveal.js@4/dist/theme/{theme}.css" id="theme">
    <style>
      html, body {{ height: 100%; margin: 0; padding: 0; }}
      .reveal h1, .reveal h2, .reveal h3 {{ text-transform: none; }}
      .reveal {{ color: #0f172a; }}
      .reveal {{ width: 100%; height: 100%; position: fixed; inset: 0; }}
      .reveal .slides {{ text-align: center; width: 100%; height: 100%; }}
      .reveal section {{ height: 100%; }}
      .reveal .slide-card {{
        position: relative;
        --accent: #2563eb;
        --accent2: #0ea5e9;
        --accent3: #06b6d4;
        --accent-rgb: 37,99,235;
        --accent2-rgb: 14,165,233;
        --accent3-rgb: 6,182,212;
        width: 100%;
        height: 100%;
        margin: 0;
        padding: clamp(44px, 6vh, 110px) clamp(44px, 6vw, 140px);
        border-radius: 0px;
        background:
          radial-gradient(1600px 760px at 10% 6%, rgba(var(--accent-rgb), 0.26), transparent 62%),
          radial-gradient(1200px 720px at 96% 12%, rgba(var(--accent2-rgb), 0.22), transparent 60%),
          radial-gradient(900px 520px at 40% 100%, rgba(var(--accent3-rgb), 0.16), transparent 60%),
          linear-gradient(180deg, rgba(248,250,252,0.98), rgba(241,245,249,0.98));
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
      }}
      .reveal .slide-card .topline {{
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 10px;
        background: linear-gradient(90deg, rgba(var(--accent-rgb), 0.90), rgba(var(--accent2-rgb), 0.82), rgba(var(--accent3-rgb), 0.72));
      }}
      .reveal .slide-card .corner {{
        position: absolute;
        top: 22px;
        right: 24px;
        display: flex;
        gap: 12px;
        align-items: center;
      }}
      .reveal .slide-card .chip {{
        padding: 8px 14px;
        border-radius: 999px;
        font-size: 12px;
        font-weight: 800;
        letter-spacing: 0.03em;
        background: rgba(255,255,255,0.70);
        border: 1px solid rgba(15, 23, 42, 0.10);
        color: rgba(15, 23, 42, 0.70);
      }}
      .reveal .slide-card .counter {{
        padding: 8px 12px;
        border-radius: 999px;
        font-size: 12px;
        font-weight: 800;
        background: rgba(255,255,255,0.70);
        border: 1px solid rgba(15, 23, 42, 0.10);
        color: rgba(15, 23, 42, 0.70);
      }}
      .reveal .slide-card .layout {{
        width: 100%;
        height: 100%;
        display: grid;
        grid-template-columns: 1.08fr 0.92fr;
        grid-template-areas: "text visual";
        gap: 70px;
        align-items: center;
        justify-items: stretch;
        max-width: 1600px;
      }}
      .reveal .slide-card .layout.reverse {{ grid-template-columns: 0.92fr 1.08fr; grid-template-areas: "visual text"; }}
      .reveal .slide-card.cover .layout {{ grid-template-columns: 1fr; grid-template-areas: "text"; justify-items: center; gap: 54px; }}
      .reveal .slide-card .text {{ grid-area: text; display: flex; flex-direction: column; align-items: center; justify-content: center; }}
      .reveal .slide-card .visual {{ grid-area: visual; display: flex; align-items: center; justify-content: center; }}
      .reveal .slide-card .visual-frame {{
        width: clamp(320px, 34vw, 580px);
        height: clamp(320px, 34vw, 580px);
        border-radius: 36px;
        padding: 18px;
        background: linear-gradient(135deg, rgba(var(--accent-rgb), 0.32), rgba(var(--accent2-rgb), 0.18), rgba(var(--accent3-rgb), 0.14));
        box-shadow: 0 26px 70px rgba(15, 23, 42, 0.16);
        position: relative;
      }}
      .reveal .slide-card .visual-frame::before {{
        content: "";
        position: absolute;
        inset: 1px;
        border-radius: 35px;
        background: rgba(255,255,255,0.70);
        border: 1px solid rgba(15, 23, 42, 0.08);
      }}
      .reveal .slide-card .visual-frame > * {{ position: relative; z-index: 1; width: 100%; height: 100%; }}
      .reveal .slide-card h2 {{ margin: 20px 0 10px; font-size: 62px; line-height: 1.08; color: #0f172a; text-align: center; max-width: 28ch; }}
      .reveal .slide-card .meta {{ margin: 2px 0 16px; color: rgba(15, 23, 42, 0.68); font-size: 18px; text-align: center; }}
      .reveal .slide-card .subtitle {{ margin: 10px 0 0; color: rgba(15, 23, 42, 0.70); font-size: 22px; line-height: 1.34; max-width: 54ch; text-align: center; }}
      .reveal .slide-card ul.bullets {{ margin-top: 28px; width: min(980px, 100%); text-align: left; display: grid; gap: 16px; padding: 0; }}
      .reveal .slide-card li {{
        list-style: none;
        font-size: 28px;
        line-height: 1.24;
        padding: 14px 18px 14px 54px;
        border-radius: 22px;
        background: rgba(255,255,255,0.70);
        border: 1px solid rgba(15, 23, 42, 0.08);
        box-shadow: 0 12px 26px rgba(15, 23, 42, 0.06);
        position: relative;
      }}
      .reveal .slide-card li::before {{
        content: "";
        position: absolute;
        left: 18px;
        top: 50%;
        transform: translateY(-50%);
        width: 22px;
        height: 22px;
        border-radius: 8px;
        background: linear-gradient(135deg, rgba(var(--accent-rgb), 0.95), rgba(var(--accent2-rgb), 0.88));
        box-shadow: 0 10px 22px rgba(var(--accent-rgb), 0.20);
      }}
      .reveal .slide-card.cover h2 {{ font-size: 72px; max-width: 24ch; text-align: center; }}
      @media (max-width: 720px) {{
        .reveal .slide-card {{ padding: 30px 26px; border-radius: 22px; }}
        .reveal .slide-card .layout {{ grid-template-columns: 1fr; gap: 22px; }}
        .reveal .slide-card h2 {{ font-size: 44px; }}
        .reveal .slide-card.cover h2 {{ font-size: 48px; }}
        .reveal .slide-card li {{ font-size: 20px; padding: 12px 12px 12px 42px; border-radius: 16px; }}
        .reveal .slide-card .visual-frame {{ width: 280px; height: 280px; padding: 10px; border-radius: 22px; }}
      }}
    </style>
  </head>
  <body>
    <div class="reveal">
      <div class="slides">
        {''.join(sections)}
      </div>
    </div>
    <script src="https://cdn.jsdelivr.net/npm/reveal.js@4/dist/reveal.js"></script>
    <script>
      const deck = new Reveal({{ hash: true, slideNumber: true, transition: 'slide', width: 1920, height: 1080, margin: 0, center: false, minScale: 0.1, maxScale: 1.6 }});
      deck.initialize();
    </script>
  </body>
</html>
""".strip()
