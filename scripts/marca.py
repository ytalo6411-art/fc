#!/usr/bin/env python3
"""COLEÇÃO 01 — Logotipo e identidade BAIRRO FC.

Símbolo v2: escudo de silhueta clássica (topo reto, bojos curvos, ponta
central) com a letra B em negativo — a contraforma revela o fundo, então o
símbolo funciona sobre qualquer superfície. Bola âmbar como acento de marca.
Wordmark desenhado como contornos preenchidos (sem dependência de fonte).
"""
import os
import sys
sys.path.insert(0, os.path.dirname(__file__))
from _common import PAL, BASE, raster, raster_bg, sheet

OUT = os.path.join(BASE, "01-marca", "svg")
PNG = os.path.join(BASE, "01-marca", "png")
os.makedirs(OUT, exist_ok=True); os.makedirs(PNG, exist_ok=True)

# ---------------------------------------------------------------- glifos
G = {
    "I": ("M0 0 H20 V100 H0 Z", 20),
    "F": ("M0 0 H46 V20 H20 V40 H40 V60 H20 V100 H0 Z", 46),
    "C": ("M56 0 H28 A28 50 0 0 0 28 100 H56 V78 H36 A12 28 0 0 1 36 22 H56 Z", 56),
    "B": ("M0 0 H30 A28 26 0 0 1 30 52 H33 A27 24 0 0 1 33 100 H0 Z "
          "M20 16 H28 A10 10 0 0 1 28 36 H20 Z M20 66 H30 A10 10 0 0 1 30 86 H20 Z", 58),
    "A": ("M20 0 H42 L62 100 H42 L38 76 H24 L20 100 H0 Z M31 20 L37 56 H25 Z", 62),
    "O": ("M31 0 C50 0 62 16 62 50 C62 84 50 100 31 100 C12 100 0 84 0 50 C0 16 12 0 31 0 Z "
          "M31 20 C41 20 42 33 42 50 C42 67 41 80 31 80 C21 80 20 67 20 50 C20 33 21 20 31 20 Z", 62),
    "R": ("M0 0 H30 A28 26 0 0 1 30 52 L58 100 H34 L20 74 V100 H0 Z "
          "M20 16 H28 A10 10 0 0 1 28 36 H20 Z", 58),
}
TRACK = 8
SPACE = 26


def wordmark(text, color, size=100, tracking=TRACK):
    parts, x = [], 0.0
    for ch in text:
        if ch == " ":
            x += SPACE; continue
        d, w = G[ch]
        parts.append(f'<path transform="translate({x} 0)" d="{d}"/>')
        x += w + tracking
    x -= tracking
    g = (f'<g fill="{color}" fill-rule="evenodd" '
         f'transform="scale({size / 100:.4f})">{"".join(parts)}</g>')
    return g, x * size / 100


# ---------------------------------------------------------------- símbolo (v2)
# Escudo 112×116: topo reto, laterais retas até y=48, curvas até a ponta (56,109).
SHIELD_ONLY = "M14 6 H98 V48 C98 76 82 96 56 109 C30 96 14 76 14 48 Z"

# B em negativo: subpaths já transformados (escala 0.64, translate 37.5,22)
B_SUB = ("M37.5 22 H56.7 A17.92 16.64 0 0 1 56.7 55.28 H58.6 "
         "A17.28 15.36 0 0 1 58.6 86 H37.5 Z "
         "M50.3 32.24 H55.4 A6.4 6.4 0 0 1 55.4 45.04 H50.3 Z "
         "M50.3 64.24 H56.7 A6.4 6.4 0 0 1 56.7 77.04 H50.3 Z")

# bola como subpath (furo, p/ versões monocromáticas)
BALL_SUB = "M73.5 87 A6.5 6.5 0 1 0 86.5 87 A6.5 6.5 0 1 0 73.5 87 Z"
BALL_CX, BALL_CY, BALL_R = 80, 87, 6.5

VB_SYM = "0 0 112 116"


def simbolo(fill, ball=None, keyline=None):
    """fill = cor do escudo; B sempre em negativo.
    ball = cor da bola (None => furo); keyline = cor da linha interna."""
    d = SHIELD_ONLY + " " + B_SUB + ("" if ball else " " + BALL_SUB)
    s = f'<path fill="{fill}" fill-rule="evenodd" d="{d}"/>'
    if keyline:
        s += (f'<path fill="none" stroke="{keyline}" stroke-width="2.5" opacity="0.5" '
              f'transform="translate(5.6 5.75) scale(0.9)" d="{SHIELD_ONLY}"/>')
    if ball:
        s += f'<circle cx="{BALL_CX}" cy="{BALL_CY}" r="{BALL_R}" fill="{ball}"/>'
    return f'<g>{s}</g>'


def save(name, body, vb, bg=None):
    bg_rect = ""
    if bg:
        p = vb.split()
        bg_rect = f'<rect x="{p[0]}" y="{p[1]}" width="{p[2]}" height="{p[3]}" fill="{bg}"/>'
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" role="img">'
           f'{bg_rect}{body}</svg>')
    with open(os.path.join(OUT, name), "w") as f:
        f.write(svg)
    return svg


files = {}

# símbolo isolado ------------------------------------------------------
files["simbolo.svg"] = save("simbolo.svg",
    simbolo(PAL["inst"], ball=PAL["ambar"], keyline=PAL["destaque"]), VB_SYM)
files["simbolo-mono-claro.svg"] = save("simbolo-mono-claro.svg",
    simbolo(PAL["branco"]), VB_SYM)
files["simbolo-mono-escuro.svg"] = save("simbolo-mono-escuro.svg",
    simbolo(PAL["grafite"]), VB_SYM)

# ícone de aplicativo / favicon ----------------------------------------
APP_BG = PAL["inst"]
APP_FG = PAL["branco"]
sc_app = 0.78
tx, ty = (120 - 112 * sc_app) / 2, (120 - 116 * sc_app) / 2
inner = (f'<g transform="translate({tx:.1f} {ty:.1f}) scale({sc_app})">'
         f'{simbolo(APP_FG, ball=PAL["ambar"])}</g>')
files["app-icon.svg"] = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">'
                         f'<rect width="120" height="120" rx="27" fill="{APP_BG}"/>{inner}</svg>')
open(os.path.join(OUT, "app-icon.svg"), "w").write(files["app-icon.svg"])

inner2 = (f'<g transform="translate({tx:.1f} {ty:.1f}) scale({sc_app})">'
          f'{simbolo(PAL["inst"], ball=PAL["ambar"])}</g>')
files["app-icon-claro.svg"] = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">'
                               f'<rect width="120" height="120" rx="27" fill="{PAL["papel"]}"/>{inner2}</svg>')
open(os.path.join(OUT, "app-icon-claro.svg"), "w").write(files["app-icon-claro.svg"])
open(os.path.join(OUT, "favicon.svg"), "w").write(files["app-icon.svg"])

# marca reduzida --------------------------------------------------------
wm_fc, wfc = wordmark("FC", PAL["grafite"], 74)
mr = (f'<g transform="translate(4 0) scale(0.9)">{simbolo(PAL["inst"], ball=PAL["ambar"])}</g>'
      f'<g transform="translate(112 15)">{wm_fc}</g>')
files["marca-reduzida.svg"] = save("marca-reduzida.svg", mr, "0 0 200 104")

# ---------------------------------------------------------------- lockups
_, w_h = wordmark("BAIRRO FC", PAL["grafite"], 88)
SYM_W, SYM_H = 112, 116
LH = 150

def lockup_body(wm_color, sym_fill, ball):
    sc = 0.95
    tx = 6
    ty = (LH - SYM_H * sc) / 2
    sym = f'<g transform="translate({tx} {ty:.1f}) scale({sc})">{simbolo(sym_fill, ball=ball)}</g>'
    wm, _w = wordmark("BAIRRO FC", wm_color, 88)
    return sym + f'<g transform="translate({tx + SYM_W * sc + 22:.1f} {(LH - 88) / 2:.1f})">{wm}</g>', \
        tx + SYM_W * sc + 22 + w_h + 8

body_h, W_H = lockup_body(PAL["grafite"], PAL["inst"], PAL["ambar"])
files["logo-horizontal.svg"] = save("logo-horizontal.svg", body_h, f"0 0 {W_H:.0f} {LH}")
body_mc, _ = lockup_body(PAL["branco"], PAL["branco"], None)
files["logo-mono-claro.svg"] = save("logo-mono-claro.svg", body_mc, f"0 0 {W_H:.0f} {LH}")
body_me, _ = lockup_body(PAL["grafite"], PAL["grafite"], None)
files["logo-mono-escuro.svg"] = save("logo-mono-escuro.svg", body_me, f"0 0 {W_H:.0f} {LH}")

# vertical ---------------------------------------------------------------
VW, VH = 480, 400
sv_sc = 1.5
stx = (VW - SYM_W * sv_sc) / 2
sty = 16
wm_v1, w1 = wordmark("BAIRRO", PAL["grafite"], 66)
wm_v2, w2 = wordmark("FC", PAL["grafite"], 66)
body_v = (
    f'<g transform="translate({stx:.1f} {sty}) scale({sv_sc})">{simbolo(PAL["inst"], ball=PAL["ambar"])}</g>'
    f'<g transform="translate({(VW - w1) / 2:.1f} 224)">{wm_v1}</g>'
    f'<g transform="translate({(VW - w2) / 2:.1f} 304)">{wm_v2}</g>')
files["logo-vertical.svg"] = save("logo-vertical.svg", body_v, f"0 0 {VW} {VH}")

for fname, c1, c2, cf, ball in [
        ("logo-vertical-mono-claro.svg", PAL["branco"], PAL["branco"], PAL["branco"], None),
        ("logo-vertical-mono-escuro.svg", PAL["grafite"], PAL["grafite"], PAL["grafite"], None)]:
    wm_a, wa = wordmark("BAIRRO", c1, 66)
    wm_b, wb = wordmark("FC", c2, 66)
    files[fname] = save(fname,
        f'<g transform="translate({stx:.1f} {sty}) scale({sv_sc})">{simbolo(cf, ball=ball)}</g>'
        f'<g transform="translate({(VW - wa) / 2:.1f} 224)">{wm_a}</g>'
        f'<g transform="translate({(VW - wb) / 2:.1f} 304)">{wm_b}</g>', f"0 0 {VW} {VH}")

# padrões gráficos derivados ---------------------------------------------
def shield_outline(stroke, sw=3, op=1.0):
    return (f'<path fill="none" stroke="{stroke}" stroke-width="{sw}" opacity="{op}" '
            f'd="{SHIELD_ONLY}"/>')

tile1 = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="160">'
         f'<g transform="translate(8 4) scale(0.52) rotate(-10 56 58)">{shield_outline(PAL["claro"], 4, 0.5)}</g>'
         f'<g transform="translate(74 70) scale(0.52) rotate(12 56 58)">{shield_outline(PAL["claro"], 4, 0.28)}</g>'
         f'</svg>')
open(os.path.join(OUT, "padrao-escudo-tile.svg"), "w").write(tile1)

tile2 = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120">'
         f'<path d="M0 84 84 0 H120 L36 120 H0 Z" fill="{PAL["branco"]}" opacity="0.05"/>'
         f'<path d="M56 120 120 56 v34 L90 120 Z" fill="{PAL["claro"]}" opacity="0.10"/>'
         f'</svg>')
open(os.path.join(OUT, "padrao-diagonal-tile.svg"), "w").write(tile2)

tile3 = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 60" width="120">'
         f'<g transform="translate(-14 -2) scale(0.44)">{shield_outline(PAL["inst"], 5, 0.5)}</g>'
         f'<g transform="translate(46 -2) scale(0.44)">{shield_outline(PAL["inst"], 5, 0.5)}</g>'
         f'<g transform="translate(106 -2) scale(0.44)">{shield_outline(PAL["inst"], 5, 0.5)}</g>'
         f'</svg>')
open(os.path.join(OUT, "padrao-borda-tile.svg"), "w").write(tile3)


def pattern_demo(bg, stroke, diag, name):
    body = (f'<rect width="800" height="500" fill="{bg}"/>'
            f'<defs><pattern id="p1" width="160" height="160" patternUnits="userSpaceOnUse">'
            f'<g transform="translate(8 4) scale(0.52) rotate(-10 56 58)">{shield_outline(stroke, 4, 0.35)}</g>'
            f'<g transform="translate(74 70) scale(0.52) rotate(12 56 58)">{shield_outline(stroke, 4, 0.2)}</g>'
            f'</pattern>'
            f'<pattern id="p2" width="120" height="120" patternUnits="userSpaceOnUse">'
            f'<path d="M0 84 84 0 H120 L36 120 H0 Z" fill="{diag}" opacity="0.35"/>'
            f'</pattern></defs>'
            f'<rect width="800" height="500" fill="url(#p1)"/>'
            f'<rect width="800" height="500" fill="url(#p2)"/>'
            f'<path d="M0 470 800 250 v50 L0 500 Z" fill="{PAL["inst"]}" opacity="0.9"/>'
            f'<path d="M0 500 800 300 v14 L0 500 Z" fill="{PAL["claro"]}" opacity="0.85"/>')
    open(os.path.join(OUT, name), "w").write(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800">{body}</svg>')


pattern_demo(PAL["grafite"], PAL["claro"], PAL["branco"], "padrao-aplicado-escuro.svg")
pattern_demo(PAL["papel"], PAL["inst"], PAL["inst"], "padrao-aplicado-claro.svg")

# ---------------------------------------------------------------- raster
from app_raster import export
export()

# ---------------------------------------------------------------- preview
prev_items, labels = [], []
for name in ["logo-vertical.svg", "logo-horizontal.svg", "logo-mono-claro.svg",
             "logo-mono-escuro.svg", "logo-vertical-mono-claro.svg",
             "logo-vertical-mono-escuro.svg", "marca-reduzida.svg"]:
    prev_items.append(open(os.path.join(OUT, name)).read())
    labels.append(name.replace(".svg", ""))
sheet(prev_items, 2, 380, 260, 24, PAL["papel"],
      os.path.join(BASE, "_previews", "marca-1.png"), labels)

prev2 = [open(os.path.join(OUT, n)).read() for n in
         ["simbolo.svg", "simbolo-mono-claro.svg", "simbolo-mono-escuro.svg",
          "app-icon.svg", "app-icon-claro.svg", "favicon.svg"]]
sheet(prev2, 6, 150, 200, 24, PAL["grafite"],
      os.path.join(BASE, "_previews", "marca-2.png"),
      [n.replace(".svg", "") for n in ["simbolo", "simbolo-mono-claro", "simbolo-mono-escuro",
                                       "app-icon", "app-icon-claro", "favicon"]],
      label_color="#B8E36A")

prev3 = [open(os.path.join(OUT, n)).read() for n in
         ["padrao-aplicado-escuro.svg", "padrao-aplicado-claro.svg",
          "padrao-escudo-tile.svg", "padrao-diagonal-tile.svg", "padrao-borda-tile.svg"]]
sheet(prev3, 3, 240, 190, 24, PAL["superficie"],
      os.path.join(BASE, "_previews", "marca-3.png"),
      ["padrao-aplicado-escuro", "padrao-aplicado-claro", "padrao-escudo-tile",
       "padrao-diagonal-tile", "padrao-borda-tile"], label_color="#B8E36A")

print("COLEÇÃO 01 OK —", len(os.listdir(OUT)), "arquivos SVG em 01-marca/svg")
