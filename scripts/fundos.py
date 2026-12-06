#!/usr/bin/env python3
"""COLEÇÃO 08 — Fundos, texturas e elementos decorativos BAIRRO FC.

Texturas discretas (opacidade baixa), fundos institucionais, fundos para
cartas e emblemas, molduras de fotografia e elemento de destaque de conquista.
"""
import os
import sys
sys.path.insert(0, os.path.dirname(__file__))
from _common import PAL, BASE, raster, raster_bg

OUT = os.path.join(BASE, "08-fundos", "svg")
PNG = os.path.join(BASE, "08-fundos", "png")
os.makedirs(OUT, exist_ok=True); os.makedirs(PNG, exist_ok=True)

SHIELD_D = "M14 6 H98 V48 C98 76 82 96 56 109 C30 96 14 76 14 48 Z"


def save(name, body, w, h):
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}">{body}</svg>'
    open(os.path.join(OUT, name), "w").write(svg)
    return svg


# 1. textura de tecido esportivo (espinha de peixe sutil)
def tecido(bg):
    tile = "".join(
        f'<path d="M{i * 8} 0 V8 M{i * 8 + 4} 8 V16" stroke="{PAL["branco"]}" stroke-width="1.2" opacity="0.05"/>'
        f'<path d="M0 {i * 8} H8 M8 {i * 8 + 4} H16" stroke="{PAL["branco"]}" stroke-width="1.2" opacity="0.05"/>'
        for i in range(2))
    return (f'<rect width="800" height="500" fill="{bg}"/>'
            f'<defs><pattern id="tec" width="16" height="16" patternUnits="userSpaceOnUse">{tile}</pattern></defs>'
            f'<rect width="800" height="500" fill="url(#tec)"/>')

save("textura-tecido-escuro.svg", tecido(PAL["grafite"]), 800, 500)
save("textura-tecido-verde.svg", tecido(PAL["inst"]), 800, 500)

# 2. textura discreta de campo (linhas de gramado + marcação central)
def campo_tex(bg, line):
    stripes = "".join(f'<rect x="{i * 100}" width="100" height="500" fill="{line}" opacity="0.025"/>'
                      for i in range(0, 16, 2))
    return (f'<rect width="800" height="500" fill="{bg}"/>{stripes}'
            f'<g stroke="{line}" stroke-width="2" fill="none" opacity="0.08">'
            f'<circle cx="400" cy="250" r="120"/>'
            f'<line x1="400" y1="0" x2="400" y2="500"/>'
            f'<circle cx="400" cy="250" r="4" fill="{line}" stroke="none"/>'
            f'<path d="M-30 60 H130 V230 H-30 M830 270 V440 H670"/></g>')

save("textura-campo-escuro.svg", campo_tex(PAL["grafite"], "#FFFFFF"), 800, 500)
save("textura-campo-verde.svg", campo_tex("#0A3527", "#FFFFFF"), 800, 500)
save("textura-campo-claro.svg", campo_tex(PAL["papel"], PAL["inst"]), 800, 500)

# 3. padrão geométrico derivado do escudo
def padrao_escudo(bg, stroke, op=0.10):
    tile = (f'<g fill="none" stroke="{stroke}" stroke-width="3" opacity="{op}">'
            f'<path d="{SHIELD_D}" transform="translate(6 4) scale(0.52)"/>'
            f'<path d="{SHIELD_D}" transform="translate(74 76) scale(0.52)"/></g>')
    return (f'<rect width="800" height="500" fill="{bg}"/>'
            f'<defs><pattern id="pe" width="160" height="160" patternUnits="userSpaceOnUse">{tile}</pattern></defs>'
            f'<rect width="800" height="500" fill="url(#pe)"/>')

save("padrao-escudo-escuro.svg", padrao_escudo(PAL["grafite"], PAL["claro"], 0.07), 800, 500)
save("padrao-escudo-verde.svg", padrao_escudo(PAL["inst"], "#FFFFFF", 0.07), 800, 500)
save("padrao-escudo-claro.svg", padrao_escudo(PAL["papel"], PAL["inst"], 0.08), 800, 500)

# 4. fundos institucionais puros (com faixa diagonal de identidade)
def institucional(bg, band, band2):
    return (f'<rect width="800" height="500" fill="{bg}"/>'
            f'<path d="M0 500 L800 210 V290 L0 500 Z" fill="{band}" opacity="0.9"/>'
            f'<path d="M0 500 L800 292 V304 L0 500 Z" fill="{band2}" opacity="0.85"/>')

save("fundo-institucional-verde.svg", institucional(PAL["inst"], "#0A3226", PAL["claro"]), 800, 500)
save("fundo-institucional-escuro.svg", institucional(PAL["grafite"], PAL["superficie"], PAL["destaque"]), 800, 500)
save("fundo-institucional-claro.svg", institucional(PAL["papel"], PAL["papel_sombra"], PAL["inst"]), 800, 500)

# 5. fundo para cartas esportivas (gradiente radial discreto + diagonais)
def fundo_carta(v="escuro"):
    if v == "escuro":
        bg, hl = PAL["grafite"], "#242E27"
    elif v == "verde":
        bg, hl = PAL["inst"], "#11503C"
    else:
        bg, hl = PAL["papel"], "#FFFFFF"
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 560">'
            f'<defs><radialGradient id="g" cx="0.3" cy="0.15" r="1.1">'
            f'<stop offset="0" stop-color="{hl}"/><stop offset="1" stop-color="{bg}"/></radialGradient></defs>'
            f'<rect width="420" height="560" fill="url(#g)"/>'
            f'<path d="M0 560 L420 180 V560 Z" fill="{PAL["branco"]}" opacity="0.03"/>'
            f'<path d="M420 560 L0 320 V560 Z" fill="{PAL["claro"]}" opacity="0.03"/>'
            f'</svg>')

for v, n in [("escuro", "escuro"), ("verde", "verde"), ("claro", "claro")]:
    open(os.path.join(OUT, f"fundo-carta-{n}.svg"), "w").write(fundo_carta(v))

# 6. fundo para emblemas (cruz sutil de centro de campo)
def fundo_emblema(bg, line):
    return (f'<rect width="600" height="600" fill="{bg}"/>'
            f'<g stroke="{line}" stroke-width="2" opacity="0.07" fill="none">'
            f'<circle cx="300" cy="300" r="210"/><circle cx="300" cy="300" r="150"/>'
            f'<line x1="90" y1="300" x2="510" y2="300"/><line x1="300" y1="90" x2="300" y2="510"/></g>'
            f'<circle cx="300" cy="300" r="4" fill="{line}" opacity="0.15"/>')

save("fundo-emblema-verde.svg", fundo_emblema(PAL["inst"], "#FFFFFF"), 600, 600)
save("fundo-emblema-escuro.svg", fundo_emblema(PAL["grafite"], "#FFFFFF"), 600, 600)
save("fundo-emblema-claro.svg", fundo_emblema(PAL["papel"], PAL["inst"]), 600, 600)

# 7. elementos diagonais de identidade (tiles)
d1 = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120">'
      f'<path d="M0 84 84 0 H120 L36 120 H0 Z" fill="{PAL["destaque"]}" opacity="0.16"/>'
      f'<path d="M56 120 120 56 v34 L90 120 Z" fill="{PAL["claro"]}" opacity="0.14"/></svg>')
open(os.path.join(OUT, "elemento-diagonal-1.svg"), "w").write(d1)
d2 = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 60" width="240">'
      f'<path d="M0 60 L60 0 H84 L24 60 Z" fill="{PAL["acao"]}"/>'
      f'<path d="M96 60 L156 0 H180 L120 60 Z" fill="{PAL["inst"]}"/>'
      f'<path d="M192 60 L252 0 H240 L216 26 V60 Z" fill="{PAL["claro"]}"/></svg>')
open(os.path.join(OUT, "elemento-diagonal-2.svg"), "w").write(d2)

# 8. textura sutil de arquibancada
def arquibancada(bg):
    rows = []
    for i in range(14):
        y = 20 + i * 34
        seats = "".join(f'<rect x="{60 + j * 26}" y="{y}" width="18" height="14" rx="3" '
                        f'fill="{PAL["branco"]}" opacity="{0.035 if (i + j) % 2 else 0.05}"/>'
                        for j in range(26))
        rows.append(f'<g transform="skewX(-16)">{seats}</g>')
    return f'<rect width="800" height="500" fill="{bg}"/>' + "".join(rows)

save("textura-arquibancada-escuro.svg", arquibancada(PAL["grafite"]), 800, 500)
save("textura-arquibancada-verde.svg", arquibancada(PAL["inst"]), 800, 500)

# 9. grafismos de marcações de campo (cabeçalho decorativo funcional)
graf = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 200" width="800">'
        f'<rect width="800" height="200" fill="{PAL["grafite"]}"/>'
        f'<g stroke="{PAL["branco"]}" opacity="0.10" fill="none" stroke-width="2.4">'
        f'<path d="M-40 170 H260 V30 H-40"/>'
        f'<rect x="120" y="70" width="100" height="60"/>'
        f'<circle cx="470" cy="100" r="86"/>'
        f'<line x1="470" y1="0" x2="470" y2="200"/>'
        f'<path d="M840 40 H700 V160 H840"/>'
        f'<circle cx="700" cy="100" r="4" fill="{PAL["branco"]}" stroke="none"/></g>'
        f'<circle cx="470" cy="100" r="4" fill="{PAL["claro"]}" opacity="0.35"/></svg>')
open(os.path.join(OUT, "grafismo-marcacoes-cabecalho.svg"), "w").write(graf)

# 10. molduras para fotografias (3 variantes)
def moldura(variante):
    W, H = 600, 750
    s = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">']
    s.append(f'<rect width="{W}" height="{H}" fill="none"/>')  # transparente
    if variante == "classica":
        s.append(f'<rect x="10" y="10" width="{W-20}" height="{H-20}" fill="none" '
                 f'stroke="{PAL["branco"]}" stroke-width="4" opacity="0.85"/>')
        s.append(f'<rect x="26" y="26" width="{W-52}" height="{H-52}" fill="none" '
                 f'stroke="{PAL["branco"]}" stroke-width="1.5" opacity="0.4"/>')
    elif variante == "esportiva":
        s.append(f'<path d="M10 10 H240 L180 76 H10 Z" fill="{PAL["inst"]}" opacity="0.92"/>')
        s.append(f'<path d="M{W} {H-90} L{W-110} {H} H{W} Z" fill="{PAL["destaque"]}" opacity="0.9"/>')
        s.append(f'<rect x="10" y="10" width="{W-20}" height="{H-20}" fill="none" '
                 f'stroke="{PAL["branco"]}" stroke-width="3" opacity="0.5"/>')
    else:  # cartão
        s.append(f'<rect x="10" y="10" width="{W-20}" height="{H-20}" rx="24" fill="none" '
                 f'stroke="{PAL["claro"]}" stroke-width="4" opacity="0.9"/>')
        s.append(f'<path d="M10 130 H10 V10 H130" fill="none" stroke="{PAL["ambar"]}" '
                 f'stroke-width="10" opacity="0.9" stroke-linecap="round"/>')
        s.append(f'<path d="M{W-10} {H-130} V{H-10} H{W-130}" fill="none" stroke="{PAL["ambar"]}" '
                 f'stroke-width="10" opacity="0.9" stroke-linecap="round"/>')
    s.append('</svg>')
    return "".join(s)

for v in ["classica", "esportiva", "cartao"]:
    open(os.path.join(OUT, f"moldura-foto-{v}.svg"), "w").write(moldura(v))

# 11. elemento de destaque para conquistas (banner/régua)
def star5(cx, cy, r, fill):
    import math
    pts = []
    for i in range(10):
        a = -math.pi / 2 + i * math.pi / 5
        rr = r if i % 2 == 0 else r * 0.45
        pts.append(f"{cx + rr * math.cos(a):.2f},{cy + rr * math.sin(a):.2f}")
    return f'<polygon points="{" ".join(pts)}" fill="{fill}"/>'


dest = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 96" width="520">'
        f'<defs><linearGradient id="dg" x1="0" y1="0" x2="1" y2="0">'
        f'<stop offset="0" stop-color="{PAL["ambar"]}"/>'
        f'<stop offset="1" stop-color="#C7902F"/></linearGradient></defs>'
        f'<path d="M0 0 H460 L520 48 L460 96 H0 Z" fill="url(#dg)"/>'
        f'<path d="M0 0 H460 L448 12 H12 L0 96 Z" fill="#F4D48A" opacity="0.5"/>'
        f'</svg>')
open(os.path.join(OUT, "elemento-conquista-banner.svg"), "w").write(dest)

estrela_strip = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 60" width="400">'
                 + "".join(star5(30 + i * 52, 30, 16, PAL["ambar"] if i % 2 == 0 else "#F4D48A")
                           for i in range(8))
                 + '</svg>')
open(os.path.join(OUT, "elemento-conquista-estrelas.svg"), "w").write(estrela_strip)

# ---------------------------------------------------------------- PNGs
for f in os.listdir(OUT):
    if f.endswith(".svg"):
        src = open(os.path.join(OUT, f)).read()
        raster_bg(src, os.path.join(PNG, f.replace(".svg", ".png")), 1600, None, None)
print("fundos OK:", len(os.listdir(OUT)), "SVG,", len(os.listdir(PNG)), "PNG")
