#!/usr/bin/env python3
"""COLEÇÃO 06 — Prancheta tática BAIRRO FC.

Campos com geometria oficial (105×68 m) em 6 recortes, 2 temas.
Marcadores e setas com versão clara (campos escuros) e escura (papel).
Folha de exercício demonstrando o uso combinado dos assets.
"""
import os
import sys
import math
sys.path.insert(0, os.path.dirname(__file__))
from _common import PAL, BASE, sheet

C = os.path.join(BASE, "06-prancheta", "svg")
os.makedirs(os.path.join(C, "campo"), exist_ok=True)
os.makedirs(os.path.join(C, "marcadores"), exist_ok=True)
os.makedirs(os.path.join(C, "setas"), exist_ok=True)

# cores de linha do campo
LN = "rgba(255,255,255,0.92)"


def stripe_fill(w, h, n=8):
    return "".join(f'<rect x="{w * i / n}" width="{w / n}" height="{h}" fill="#FFFFFF" opacity="0.025"/>'
                   for i in range(0, n, 2))


def arc_path(cx, cy, r, a0, a1, stroke, sw=2.2):
    """Arco de a0 a a1 (graus, 0=+x, sentido horário em y-para-baixo)."""
    x0 = cx + r * math.cos(math.radians(a0)); y0 = cy + r * math.sin(math.radians(a0))
    x1 = cx + r * math.cos(math.radians(a1)); y1 = cy + r * math.sin(math.radians(a1))
    large = 1 if abs(a1 - a0) > 180 else 0
    sweep = 1
    return f'<path d="M{x0:.1f} {y0:.1f} A{r:.1f} {r:.1f} 0 {large} {sweep} {x1:.1f} {y1:.1f}" fill="none" stroke="{stroke}" stroke-width="{sw}"/>'


class Pitch:
    """Desenha um campo em metros; sx converte para px."""

    def __init__(self, ox, oy, s, x0=0, x1=105, y0=0, y1=68, theme="verde", goals=True, stripes=True):
        self.ox, self.oy, self.s = ox, oy, s
        self.x0, self.x1, self.y0, self.y1 = x0, x1, y0, y1
        self.parts = []
        self.sw = 2.2
        if theme == "verde":
            self.fg = PAL["inst"]
        else:
            self.fg = PAL["grafite"]

    def P(self, x, y):
        return (self.ox + (x - self.x0) * self.s, self.oy + (y - self.y0) * self.s)

    def line(self, x0, y0, x1, y1, stroke=LN, sw=None, dash=None):
        a = self.P(x0, y0); b = self.P(x1, y1)
        d = f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}" stroke="{stroke}" stroke-width="{sw or self.sw}"'
        if dash:
            d += f' stroke-dasharray="{dash}"'
        self.parts.append(d + ' stroke-linecap="round"/>')

    def circle_m(self, cx, cy, r, stroke=LN, sw=None, fill="none", dash=None):
        a = self.P(cx, cy)
        d = f'<circle cx="{a[0]:.1f}" cy="{a[1]:.1f}" r="{r * self.s:.1f}" fill="{fill}" stroke="{stroke}" stroke-width="{sw or self.sw}"'
        if dash:
            d += f' stroke-dasharray="{dash}"'
        self.parts.append(d + "/>")

    def rect_m(self, x0, y0, x1, y1, stroke=LN, sw=None, fill="none", dash=None, rx=0):
        a = self.P(x0, y0); b = self.P(x1, y1)
        d = (f'<rect x="{a[0]:.1f}" y="{a[1]:.1f}" width="{b[0] - a[0]:.1f}" height="{b[1] - a[1]:.1f}" '
             f'rx="{rx * self.s:.1f}" fill="{fill}" stroke="{stroke}" stroke-width="{sw or self.sw}"')
        if dash:
            d += f' stroke-dasharray="{dash}"'
        self.parts.append(d + "/>")

    def arc_m(self, cx, cy, r, a0, a1, stroke=LN, sw=None):
        c = self.P(cx, cy)
        self.parts.append(arc_path(c[0], c[1], r * self.s, a0, a1, stroke, sw or self.sw))

    def dot_m(self, x, y, r=0.35, fill=LN):
        a = self.P(x, y)
        self.parts.append(f'<circle cx="{a[0]:.1f}" cy="{a[1]:.1f}" r="{r * self.s:.1f}" fill="{fill}"/>')

    # ---------------------------------------------------- elementos oficiais
    def outline(self):
        self.rect_m(self.x0, self.y0, self.x1, self.y1)

    def halfway(self, with_circle=True):
        if self.x0 <= 52.5 <= self.x1 and self.y0 == 0 and self.y1 == 68:
            self.line(52.5, 0, 52.5, 68)
            if with_circle:
                self.circle_m(52.5, 34, 9.15)
                self.dot_m(52.5, 34)

    def boxes_left(self, arc=True):
        self.rect_m(0, 13.84, 16.5, 54.16)
        self.rect_m(0, 24.84, 5.5, 43.16)
        self.dot_m(11, 34)
        if arc:
            ang = math.degrees(math.acos(5.5 / 9.15))
            self.arc_m(11, 34, 9.15, -ang, ang)

    def boxes_right(self, arc=True):
        self.rect_m(88.5, 13.84, 105, 54.16)
        self.rect_m(99.5, 24.84, 105, 43.16)
        self.dot_m(94, 34)
        if arc:
            ang = math.degrees(math.acos(5.5 / 9.15))
            self.arc_m(94, 34, 9.15, 180 - ang, 180 + ang)

    def corners(self):
        for (cx, cy, a0, a1) in [(0, 0, 0, 90), (105, 0, 90, 180),
                                 (105, 68, 180, 270), (0, 68, 270, 360)]:
            if self.x0 <= cx <= self.x1 and self.y0 <= cy <= self.y1:
                self.arc_m(cx, cy, 1, a0, a1, sw=1.8)

    def goal_left(self):
        a = self.P(0, 30.34); b = self.P(-2.2, 37.66)
        self.parts.append(f'<rect x="{a[0]:.1f}" y="{a[1]:.1f}" width="{b[0] - a[0]:.1f}" height="{b[1] - a[1]:.1f}" fill="none" stroke="{LN}" stroke-width="2.6"/>')

    def goal_right(self):
        a = self.P(105, 30.34); b = self.P(107.2, 37.66)
        self.parts.append(f'<rect x="{a[0]:.1f}" y="{a[1]:.1f}" width="{b[0] - a[0]:.1f}" height="{b[1] - a[1]:.1f}" fill="none" stroke="{LN}" stroke-width="2.6"/>')

    def stripes(self, w_total=105):
        if self.x1 - self.x0 < 20:
            return
        a = self.P(self.x0, self.y0); b = self.P(self.x1, self.y1)
        n = max(6, int((self.x1 - self.x0) / 12))
        wpx = (b[0] - a[0]) / n
        out = []
        for i in range(0, n, 2):
            out.append(f'<rect x="{a[0] + i * wpx:.1f}" y="{a[1]:.1f}" width="{wpx:.1f}" height="{b[1] - a[1]:.1f}" fill="#FFFFFF" opacity="0.03"/>')
        self.parts.extend(out)

    def svg(self, w, h, name, outdir):
        body = "".join(self.parts)
        s = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}">'
             f'<rect width="{w}" height="{h}" rx="18" fill="{self.fg}"/>'
             f'<g clip-path="url(#cp)"><clipPath id="cp"><rect width="{w}" height="{h}" rx="18"/></clipPath>'
             f'{body}</g></svg>')
        with open(os.path.join(outdir, name), "w") as f:
            f.write(s)
        return s


def build_fields():
    out = os.path.join(C, "campo")
    made = []
    # completo
    for theme, suf in [("verde", ""), ("grafite", "-grafite")]:
        p = Pitch(40, 40, 7.6, theme=theme)
        p.stripes(); p.outline(); p.halfway(); p.boxes_left(); p.boxes_right()
        p.corners(); p.goal_left(); p.goal_right()
        made.append(p.svg(880, 600, f"campo-completo{suf}.svg", out))
    # meio-campo (metade direita)
    for theme, suf in [("verde", ""), ("grafite", "-grafite")]:
        p = Pitch(30, 40, 8.2, x0=52.5, x1=105, theme=theme)
        p.stripes(); p.outline(); p.line(52.5, 0, 52.5, 68)  # linha do meio na borda
        p.boxes_right(); p.corners(); p.goal_right()
        p.arc_m(52.5, 34, 9.15, -90, 90)  # círculo central (metade visível)
        made.append(p.svg(490, 600, f"campo-meio{suf}.svg", out))
    # terço ofensivo
    for theme, suf in [("verde", ""), ("grafite", "-grafite")]:
        p = Pitch(28, 40, 10.4, x0=68, x1=105, theme=theme)
        p.outline(); p.boxes_right(); p.goal_right()
        p.corners()
        made.append(p.svg(420, 600, f"campo-terco-ofensivo{suf}.svg", out))
    # terço defensivo
    for theme, suf in [("verde", ""), ("grafite", "-grafite")]:
        p = Pitch(28, 40, 10.4, x0=0, x1=37, theme=theme)
        p.outline(); p.boxes_left(); p.goal_left(); p.corners()
        made.append(p.svg(420, 600, f"campo-terco-defensivo{suf}.svg", out))
    # área de finalização
    for theme, suf in [("verde", ""), ("grafite", "-grafite")]:
        p = Pitch(30, 46, 13.2, x0=0, x1=25, y0=4, y1=64, theme=theme)
        p.rect_m(0, 4, 25, 64)  # recorte
        p.rect_m(0, 13.84, 16.5, 54.16)
        p.rect_m(0, 24.84, 5.5, 43.16)
        p.dot_m(11, 34)
        ang = math.degrees(math.acos(5.5 / 9.15))
        p.arc_m(11, 34, 9.15, -ang, ang)
        p.goal_left()
        made.append(p.svg(360, 800, f"campo-area-finalizacao{suf}.svg", out))
    # campo reduzido
    for theme, suf in [("verde", ""), ("grafite", "-grafite")]:
        p = Pitch(40, 48, 9.6, x0=0, x1=42, y0=0, y1=26, theme=theme)
        p.rect_m(0, 0, 42, 26)
        p.line(21, 0, 21, 26)
        p.circle_m(21, 13, 3.2)
        p.dot_m(21, 13)
        # mini-gols
        for (gx0, gx1) in [(-1.6, 0), (42, 43.6)]:
            a = p.P(gx0, 10.4); b = p.P(gx1, 15.6)
            rx, rw = min(a[0], b[0]), abs(b[0] - a[0])
            p.parts.append(f'<rect x="{rx:.1f}" y="{a[1]:.1f}" width="{rw:.1f}" height="{b[1] - a[1]:.1f}" fill="none" stroke="{LN}" stroke-width="2.4"/>')
        made.append(p.svg(500, 350, f"campo-reduzido{suf}.svg", out))
    return made


# --------------------------------------------------------------- marcadores
def m_jogador(num="10", color="#FFFFFF", num_color=PAL["inst"], ring="#16A34A"):  # noqa
    return (f'<circle cx="24" cy="24" r="15.5" fill="{color}" stroke="{ring}" stroke-width="3"/>'
            f'<text x="24" y="24.5" dominant-baseline="central" text-anchor="middle" '
            f'font-family="Arial" font-weight="700" font-size="13" fill="{num_color}">{num}</text>')


def m_goleiro(color=PAL["ambar"], num_color=PAL["grafite"]):
    return (f'<circle cx="24" cy="24" r="15.5" fill="{color}"/>'
            f'<text x="24" y="24.5" dominant-baseline="central" text-anchor="middle" '
            f'font-family="Arial" font-weight="700" font-size="13" fill="{num_color}">1</text>')


def m_adversario(line="#FFFFFF", inner="#202924"):
    return (f'<circle cx="24" cy="24" r="15" fill="{inner}" stroke="{line}" stroke-width="2.6"/>'
            f'<circle cx="24" cy="24" r="6" fill="{line}"/>')


def m_bola(color=PAL["ambar"], seam="#151B18"):
    return (f'<circle cx="24" cy="24" r="10.5" fill="{color}"/>'
            f'<circle cx="24" cy="24" r="3.2" fill="{seam}"/>'
            f'<path d="M24 13.5v4M24 30.5v4M14 24h4M30 24h4M17 17l3 3M28 28l3 3M31 17l-3 3M20 28l-3 3" '
            f'stroke="{seam}" stroke-width="1.6" fill="none"/>')


def m_cone(color=PAL["ambar"]):
    return (f'<path d="M24 12 34 33 H14 Z" fill="{color}" opacity="0.92"/>'
            f'<path d="M14 33 h20" stroke="{color}" stroke-width="3" stroke-linecap="round"/>')


def m_barreira(line="#FFFFFF"):
    heads = ""
    for i, x in enumerate([13, 24, 35]):
        heads += (f'<circle cx="{x}" cy="22" r="5" fill="none" stroke="{line}" stroke-width="2.4"/>'
                  f'<path d="M{x} 27 v9" stroke="{line}" stroke-width="2.4" stroke-linecap="round"/>')
    return heads


def m_mini_gol(line="#FFFFFF"):
    return (f'<rect x="6" y="16" width="36" height="17" fill="none" stroke="{line}" stroke-width="3"/>'
            f'<path d="M12 16v17M18 16v17M24 16v17M30 16v17M36 16v17M6 22.5h36" stroke="{line}" stroke-width="1.1" opacity="0.6"/>')


def m_gol(line="#FFFFFF"):
    return (f'<rect x="4" y="10" width="40" height="28" fill="none" stroke="{line}" stroke-width="3.4"/>'
            f'<path d="M10 10v28M17 10v28M24 10v28M31 10v28M38 10v28M4 17.5h40M4 25h40M4 31h40" '
            f'stroke="{line}" stroke-width="1.1" opacity="0.55"/>')


def m_escada(line="#FFFFFF"):
    rungs = "".join(f'<path d="M{10 + i * 7} 12 v24" stroke="{line}" stroke-width="2.2"/>' for i in range(1, 6))
    return (f'<rect x="10" y="12" width="35" height="24" fill="none" stroke="{line}" stroke-width="2.6" rx="2"/>'
            + rungs)


def m_zona(stroke="#22C55E", fill_stroke_op=0.14):
    return (f'<rect x="5" y="10" width="38" height="28" rx="7" fill="{stroke}" opacity="{fill_stroke_op}"/>'
            f'<rect x="5" y="10" width="38" height="28" rx="7" fill="none" stroke="{stroke}" '
            f'stroke-width="2.6" stroke-dasharray="6 5"/>')


def build_markers():
    out = os.path.join(C, "marcadores")
    W = lambda b: (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">{b}</svg>')
    pairs = {
        "jogador": (W(m_jogador()), W(m_jogador(color=PAL["grafite"], num_color="#FFFFFF", ring=PAL["inst"]))),
        "jogador-7": (W(m_jogador("7")), W(m_jogador("7", color=PAL["grafite"], num_color="#FFFFFF", ring=PAL["inst"]))),
        "jogador-9": (W(m_jogador("9")), W(m_jogador("9", color=PAL["grafite"], num_color="#FFFFFF", ring=PAL["inst"]))),
        "goleiro": (W(m_goleiro()), W(m_goleiro(color="#C7902F"))),
        "adversario": (W(m_adversario()), W(m_adversario(line=PAL["grafite"], inner="#FFFFFF"))),
        "bola": (W(m_bola()), W(m_bola(seam="#5A4620"))),
        "cone": (W(m_cone()), W(m_cone(color="#C7902F"))),
        "barreira": (W(m_barreira()), W(m_barreira(line=PAL["grafite"]))),
        "mini-gol": (W(m_mini_gol()), W(m_mini_gol(line=PAL["grafite"]))),
        "gol": (W(m_gol()), W(m_gol(line=PAL["grafite"]))),
        "escada-agilidade": (W(m_escada()), W(m_escada(line=PAL["grafite"]))),
        "zona-movimentacao": (W(m_zona()), W(m_zona(stroke=PAL["inst"], fill_stroke_op=0.12))),
    }
    for name, (light, dark) in pairs.items():
        open(os.path.join(out, f"{name}.svg"), "w").write(light)
        open(os.path.join(out, f"{name}-escuro.svg"), "w").write(dark)


# --------------------------------------------------------------- setas
def arrow_head(x, y, angle, size=9, color="#FFFFFF"):
    a = math.radians(angle)
    p1 = (x, y)
    p2 = (x - size * math.cos(a - 0.42), y - size * math.sin(a - 0.42))
    p3 = (x - size * math.cos(a + 0.42), y - size * math.sin(a + 0.42))
    return (f'<polygon points="{p1[0]:.1f},{p1[1]:.1f} {p2[0]:.1f},{p2[1]:.1f} {p3[0]:.1f},{p3[1]:.1f}" '
            f'fill="{color}"/>')


def build_arrows():
    out = os.path.join(C, "setas")
    VB = "0 0 132 48"

    def save(name, body):
        open(os.path.join(out, name + ".svg"), "w").write(
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{VB}">{body}</svg>')

    specs = {
        # nome: (cor_clara, cor_escura, construtor)
        "passe": ("#FFFFFF", "#1F2E26",
                  lambda c: f'<path d="M10 24 H116" stroke="{c}" stroke-width="3.4" stroke-linecap="round"/>'
                            + arrow_head(122, 24, 0, 11, c)),
        "deslocamento": ("#B8E36A", "#0B3D2E",
                         lambda c: f'<path d="M10 24 H116" stroke="{c}" stroke-width="3.2" stroke-linecap="round" '
                                   f'stroke-dasharray="9 7"/>' + arrow_head(122, 24, 0, 11, c)),
        "conducao": ("#E6B04A", "#B8862E",
                     lambda c: f'<path d="M10 24 C22 10 30 10 40 24 C50 38 58 38 68 24 C78 10 86 10 96 24 C101 31 106 34 112 34" '
                               f'fill="none" stroke="{c}" stroke-width="3.4" stroke-linecap="round"/>'
                               + arrow_head(118, 36, 42, 10, c)),
        "pressao": ("#DC4545", "#DC4545",
                    lambda c: f'<path d="M10 24 H88" stroke="{c}" stroke-width="3.4" stroke-linecap="round"/>'
                              f'<path d="M62 12 74 24 62 36" fill="none" stroke="{c}" stroke-width="3.4" '
                              f'stroke-linecap="round" stroke-linejoin="round"/>'
                              f'<path d="M78 12 90 24 78 36" fill="none" stroke="{c}" stroke-width="3.4" '
                              f'stroke-linecap="round" stroke-linejoin="round"/>'
                              + arrow_head(100, 24, 0, 11, c)),
        "posicionamento": ("#D8DCD3", "#8B958E",
                           lambda c: f'<path d="M10 24 H120" stroke="{c}" stroke-width="3" stroke-linecap="round" '
                                     f'stroke-dasharray="1.5 8"/>'),
    }
    for name, (cl, esc, build) in specs.items():
        save(name, build(cl))
        save(name + "-escuro", build(esc))


# --------------------------------------------------------------- exemplo de uso
def build_exemplo():
    W, H = 920, 640
    parts = [f'<rect width="{W}" height="{H}" rx="20" fill="{PAL["grafite"]}"/>']
    # header
    parts.append(f'<rect x="36" y="30" width="6" height="34" rx="3" fill="{PAL["destaque"]}"/>')
    parts.append(f'<text x="56" y="56" font-family="Archivo, Arial" font-size="22" font-weight="800" '
                 f'fill="#FFFFFF">RONDO 5 × 2</text>')
    parts.append(f'<text x="240" y="56" font-family="Archivo, Arial" font-size="14" '
                 f'fill="{PAL["cinza"]}">posse · 2 toques · ampliação</text>')
    parts.append(f'<text x="{W - 36}" y="56" text-anchor="end" font-family="Archivo, Arial" font-size="13" '
                 f'letter-spacing="1.5" fill="{PAL["cinza"]}">SESSÃO 04 · 18 MIN</text>')

    # campo reduzido central
    inner = open(os.path.join(C, "campo", "campo-reduzido.svg")).read()
    a = inner.find(">") + 1; b = inner.rfind("</svg>")
    parts.append(f'<g transform="translate(60 100)">{inner[a:b]}</g>')

    # grades de legenda
    def leg(x, y, key, label, scale=0.62):
        svg = open(os.path.join(C, "marcadores", key + ".svg")).read()
        a = svg.find(">") + 1; b = svg.rfind("</svg>")
        return (f'<g transform="translate({x} {y}) scale({scale})">{svg[a:b]}</g>'
                f'<text x="{x + 52}" y="{y + 30}" font-family="Archivo, Arial" font-size="13" fill="{PAL["cinza"]}">{label}</text>')

    x0, y0 = 660, 130
    for i, (k, lb) in enumerate([("jogador", "Atleta"), ("goleiro", "Goleiro"),
                                 ("adversario", "Adversário"), ("bola", "Bola"),
                                 ("cone", "Cone"), ("escada-agilidade", "Escada")]):
        parts.append(leg(x0 + (i % 2) * 128, y0 + (i // 2) * 56, k, lb))

    def leg_s(x, y, key, label, scale=0.42):
        svg = open(os.path.join(C, "setas", key + ".svg")).read()
        a = svg.find(">") + 1; b = svg.rfind("</svg>")
        return (f'<g transform="translate({x} {y}) scale({scale})">{svg[a:b]}</g>'
                f'<text x="{x}" y="{y + 62}" font-family="Archivo, Arial" font-size="13" fill="{PAL["cinza"]}">{label}</text>')

    for i, (k, lb) in enumerate([("passe", "Passe"), ("deslocamento", "Deslocamento"),
                                 ("conducao", "Condução"), ("pressao", "Pressão")]):
        parts.append(leg_s(660 + i * 62, 320, k, lb, 0.5))

    # jogadores do rondo (sobre o campo)
    def marker(x, y, key, sc=0.66, rot=0):
        svg = open(os.path.join(C, "marcadores", key + ".svg")).read()
        a = svg.find(">") + 1; b = svg.rfind("</svg>")
        return (f'<g transform="translate({x - 24 * sc} {y - 24 * sc}) scale({sc})">{svg[a:b]}</g>')

    def arrow(x, y, key, sc=0.7, rot=0):
        svg = open(os.path.join(C, "setas", key + ".svg")).read()
        a = svg.find(">") + 1; b = svg.rfind("</svg>")
        return (f'<g transform="translate({x} {y}) rotate({rot}) scale({sc})">{svg[a:b]}</g>')

    # posições no campo (canvas do campo: translate(60 100), 500×350 → campo 403×250 @ (40,48)+)
    FX, FY = 60 + 40, 100 + 48   # origem do campo em px
    s = 9.6
    def m2p(xm, ym):
        return (FX + xm * s, FY + ym * s)

    ring = [(3.2, 4.0), (14.5, 2.2), (30.5, 2.8), (38.8, 9.5), (36.5, 21.5), (10, 23.2)]
    nums = ["jogador-7", "jogador", "jogador-9", "jogador-7", "jogador", "jogador-9"]
    for i, (xm, ym) in enumerate(ring):
        x, y = m2p(xm, ym)
        parts.append(marker(x, y, nums[i], 0.62))
    # 2 adversários dentro
    for xm, ym in [(18, 12.5), (26, 13.5)]:
        x, y = m2p(xm, ym)
        parts.append(marker(x, y, "adversario", 0.62))
    # bola com primeiro jogador
    bx, by = m2p(9.5, 6.2)
    parts.append(marker(bx, by, "bola", 0.5))
    # setas de passe (branco)
    for (x0m, y0m), ang in [((6.5, 6.5), 15), ((21, 3.4), 20), ((35, 5.8), 55), ((38.5, 13.5), 120)]:
        x, y = m2p(x0m, y0m)
        parts.append(f'<g transform="translate({x} {y}) rotate({ang}) scale(0.52)">'
                     + arrow(0, 0, "passe", 1.0) + "</g>")
    # deslocamento de um jogador
    x, y = m2p(30.5, 2.8)
    parts.append(f'<g transform="translate({x} {y}) rotate(115) scale(0.5)">'
                 + arrow(10, 30, "deslocamento", 1.0) + "</g>")
    # zona de movimentação
    zx, zy = m2p(15.5, 8.5)
    svgz = open(os.path.join(C, "marcadores", "zona-movimentacao.svg")).read()
    a = svgz.find(">") + 1; b = svgz.rfind("</svg>")
    parts.append(f'<g transform="translate({zx} {zy}) scale(1.35)">{svgz[a:b]}</g>')

    # rodapé
    parts.append(f'<text x="60" y="{H - 28}" font-family="Archivo, Arial" font-size="12.5" '
                 f'fill="{PAL["cinza"]}">Objetivo: manter a posse com 2 toques; adversários pressionam em dupla.</text>')
    parts.append(f'<text x="{W - 60}" y="{H - 28}" text-anchor="end" font-family="Archivo, Arial" '
                 f'font-size="11" letter-spacing="1.5" fill="{PAL["grafite_alto"]}">BAIRRO FC · PRANCHETA</text>')

    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">{"".join(parts)}</svg>'
    open(os.path.join(C, "prancheta-exemplo-rondo.svg"), "w").write(svg)


# --------------------------------------------------------------- previews
build_fields()
build_markers()
build_arrows()
build_exemplo()


prev = [open(os.path.join(C, "campo", f)).read() for f in
        ["campo-completo.svg", "campo-completo-grafite.svg", "campo-meio.svg",
         "campo-terco-ofensivo.svg", "campo-terco-defensivo.svg", "campo-area-finalizacao.svg"]]
sheet(prev, 3, 220, 300, 20, PAL["superficie"], os.path.join(BASE, "_previews", "prancheta-1.png"))

prev = [open(os.path.join(C, "marcadores", f)).read() for f in
        ["jogador.svg", "goleiro.svg", "adversario.svg", "bola.svg", "cone.svg", "barreira.svg",
         "mini-gol.svg", "gol.svg", "escada-agilidade.svg", "zona-movimentacao.svg"]]
sheet(prev, 5, 84, 84, 20, PAL["inst"], os.path.join(BASE, "_previews", "prancheta-2.png"))

prev = [open(os.path.join(C, "setas", f)).read() for f in
        ["passe.svg", "deslocamento.svg", "conducao.svg", "pressao.svg", "posicionamento.svg"]]
sheet(prev, 2, 200, 100, 20, PAL["inst"], os.path.join(BASE, "_previews", "prancheta-3.png"))

print("prancheta OK")
