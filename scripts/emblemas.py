#!/usr/bin/env python3
"""COLEÇÃO 03 — Emblemas e conquistas BAIRRO FC.

Estrutura comum: escudo/insígnia base (formas derivadas do símbolo da marca)
+ pictograma central claro + faixa inferior com estrelas de hierarquia.
Hierarquia por acabamento (mesma estrutura, tratamento visual distinto):
  bronze / prata / ouro / elite — sem metais exagerados nem ornamentos.
"""
import os
import sys
sys.path.insert(0, os.path.dirname(__file__))
from _common import PAL, BASE, sheet, raster

OUT_A = os.path.join(BASE, "03-emblemas", "svg", "atleta")
OUT_T = os.path.join(BASE, "03-emblemas", "svg", "treinador")
PNG = os.path.join(BASE, "03-emblemas", "png")
for d in (OUT_A, OUT_T, PNG):
    os.makedirs(d, exist_ok=True)

W, H = 120, 132

# ------------------------------------------------------------- acabamentos
TIER = {
    "bronze": {"base": "#8C5A3C", "edge": "#6E4429", "hi": "#B07851",
               "plate": "#A56D48", "star": "#E9D9CF"},
    "prata":  {"base": "#A8B0AC", "edge": "#7E8783", "hi": "#CBD3CE",
               "plate": "#BDC5C0", "star": "#F2F5F3"},
    "ouro":   {"base": "#D9A83F", "edge": "#A97F24", "hi": "#F0C968",
               "plate": "#E6B951", "star": "#FBF3DC"},
    "elite":  {"base": "#123A2C", "edge": PAL["ambar"], "hi": "#1C5540",
               "plate": "#164733", "star": PAL["claro"]},
}


def tier_defs(t):
    td = TIER[t]
    return (f'<linearGradient id="g-{t}" x1="0" y1="0" x2="0" y2="1">'
            f'<stop offset="0" stop-color="{td["hi"]}"/>'
            f'<stop offset="0.55" stop-color="{td["base"]}"/>'
            f'<stop offset="1" stop-color="{td["edge"]}"/></linearGradient>')


# ------------------------------------------------------------- bases
def shield_base(t):
    """Escudo clássico com borda interna — derivado do símbolo da marca."""
    td = TIER[t]
    return (
        f'<path d="M14 8 H106 V52 C106 84 88 106 60 120 C32 106 14 84 14 52 Z" fill="url(#g-{t})" stroke="{td["edge"]}" stroke-width="2"/>'
        f'<path d="M21 15 H99 V51 C99 79 83 99 60 112 C37 99 21 79 21 51 Z" fill="{td["plate"]}" opacity="0.45"/>'
        f'<path d="M21 15 H99 V51 C99 60 96 68 92 75 L28 75 C24 68 21 60 21 51 Z" fill="{td["base"]}" opacity="0.5"/>')


def band(t, stars=None):
    """Faixa inferior com estrelas de hierarquia."""
    td = TIER[t]
    s = f'<path d="M26 86 H94 L88 102 H32 Z" fill="{td["edge"]}" opacity="0.85"/>'
    total = {"bronze": 1, "prata": 2, "ouro": 3, "elite": 4}[t]
    if stars is not None:
        total = min(total, stars)
    cx0 = 60 - (total - 1) * 5
    for i in range(total):
        x = cx0 + i * 10
        s += star(x, 94, 3.4, td["star"])
    return s


def star(cx, cy, r, fill):
    pts = []
    import math
    for i in range(10):
        ang = -math.pi / 2 + i * math.pi / 5
        rr = r if i % 2 == 0 else r * 0.45
        pts.append(f"{cx + rr * math.cos(ang):.2f},{cy + rr * math.sin(ang):.2f}")
    return f'<polygon points="{" ".join(pts)}" fill="{fill}"/>'


def icon_stroke(body, color, sw=3.2, scale=1.0, dx=0, dy=0):
    return (f'<g transform="translate({dx} {dy}) scale({scale})" fill="none" stroke="{color}" '
            f'stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round">{body}</g>')


# ------------------------------------------------------------- pictogramas (viewBox 24)
P = {
    "artilheiro": '<path d="M12 3.6 14 9h5.6l-4.5 3.4 1.7 5.5L12 14.6 7.2 17.9l1.7-5.5L4.4 9H10Z"/>'
                  '<circle cx="12" cy="12" r="0" />',
    "driblador": '<circle cx="9" cy="17.4" r="3.2"/><path d="M11.4 15.2c2.8-2.8 3.6-6.2 3.4-10.2"/>'
                 '<path d="M14.8 5c1.9-.6 3.6-.2 5 .9"/>',
    "garcom": '<path d="M4 12.6h16"/><path d="M14.8 8.4 20.4 12l-5.6 3.6"/>'
              '<circle cx="7" cy="8.4" r="2.6"/><circle cx="7" cy="16" r="2.6"/>',
    "maestro": '<circle cx="12" cy="12" r="8"/><path d="M12 7.4v9.2M8.6 9.4h6.8M8.6 14.6h6.8"/>',
    "muralha": '<path d="M4 19.4V9.8h4.4V6.6h3.2v3.2h3.4V6.6h3.2v3.2H20v9.6Z"/>'
               '<path d="M4 14.6h16"/>',
    "velocista": '<path d="M5 18.6c3.4-1.4 5-3.8 5-7 0-2.4-1.2-4.4-3.2-5.6"/>'
                 '<path d="M10.8 12.4c3-1.4 5.6-1.6 8.6-.6"/><path d="M13 7.2l4.6-2.2M13.8 12.8l5 .4"/>',
    "capitao": '<path d="M12 3.4 14.2 8.6 19.8 9.2 15.6 12.9 17 18.4 12 15.4 7 18.4 8.4 12.9 4.2 9.2 9.8 8.6Z"/>'
               '<path d="M8.4 20.4h7.2"/>',
    "lider": '<circle cx="12" cy="8" r="3.4"/><path d="M6 19.4c.5-3.4 2.6-5 6-5s5.5 1.6 6 5"/>'
             '<path d="M4.6 5.6 6.8 7M19.4 5.6 17.2 7"/>',
    "versatil": '<circle cx="12" cy="12" r="3.4"/><circle cx="12" cy="12" r="8"/>'
                '<path d="M12 4v4.6M12 15.4V20M4 12h4.6M15.4 12H20"/>',
    "finalizador": '<circle cx="10.4" cy="13.6" r="4.4"/><path d="M13.4 10.8 19.6 4.6"/>'
                   '<path d="M17.6 4.2h2.6v2.6"/>',
    "passes": '<path d="M4.6 12.6h14.8"/><path d="M15.6 8.8 19.8 12.6l-4.2 3.8"/>'
              '<circle cx="6.8" cy="7.6" r="2.2"/><circle cx="6.8" cy="17" r="2.2"/>',
    "defesa": '<path d="M12 3.6 19 6.2v5.8c0 4.4-2.8 7.3-7 9-4.2-1.7-7-4.6-7-9V6.2Z"/>'
              '<path d="m8.6 11.8 2.4 2.6 4.4-5"/>',
    # treinadores
    "estrategista": '<rect x="4.4" y="4.4" width="15.2" height="15.2" rx="2.4"/>'
                    '<circle cx="9" cy="9.6" r="1.5"/><circle cx="15" cy="9.6" r="1.5"/>'
                    '<circle cx="12" cy="15.4" r="1.5"/><path d="M9.6 10.4 11.2 13.8M14.4 10.4 12.8 13.8"/>',
    "formador": '<path d="M12 4.6c2.6 2.6 4 5.4 4 8.4 0 3.4-1.6 5.6-4 6.4-2.4-.8-4-3-4-6.4 0-3 1.4-5.8 4-8.4Z"/>'
                '<path d="M9.4 13.4c1.8 1.2 3.4 1.2 5.2 0"/>',
    "def_esp": '<path d="M12 3.6 19 6.2v5.8c0 4.4-2.8 7.3-7 9-4.2-1.7-7-4.6-7-9V6.2Z"/>'
               '<path d="M12 7v6.6M9 10h6"/>',
    "ataque_esp": '<path d="M4.6 19.4 12 4.6l7.4 14.8"/><path d="M8.2 13.6h7.6"/>'
                  '<circle cx="12" cy="4.6" r="1.4"/>',
    "bola_parada": '<path d="M12 3.6c2.2 3.2 5 4.6 5 8.6a5 5 0 0 1-10 0c0-4 2.8-5.4 5-8.6Z"/>'
                   '<path d="M9.4 12.6 12 15.4l2.6-2.8"/><path d="M4.4 19.8h15.2"/>',
    "analista": '<rect x="4.4" y="5" width="15.2" height="11.4" rx="2"/>'
                '<path d="M7.4 13.4v-3M10.6 13.4V8.6M13.8 13.4v-2M17 13.4V7.4"/>'
                '<path d="M9 19.6h6"/>',
    "goleiros": '<path d="M4.6 8.2h14.8v5.4a4.4 4.4 0 0 1-4.4 4.4H9a4.4 4.4 0 0 1-4.4-4.4Z"/>'
                '<path d="M8.4 8.2V5.8M12 8.2V5.4M15.6 8.2V5.8"/>',
    "base": '<circle cx="9.4" cy="8" r="3"/><path d="M4.4 19c.4-3 2.2-4.6 5-4.6 2.9 0 4.7 1.6 5 4.6"/>'
            '<path d="M15.6 7.6c2 .4 3.4 1.6 4.2 3.4M16.4 12.6c1.8.5 3 1.6 3.8 3.2"/>',
    "lider_grupo": '<circle cx="8.6" cy="8.4" r="3"/><path d="M3.6 19.2c.4-3 2.2-4.8 5-4.8s4.6 1.8 5 4.8"/>'
                   '<path d="m14.6 7 2 2 4-4.4"/>',
}

DESC = {
    "artilheiro": "Máximo de gols registrados na temporada",
    "driblador": "Dribles bem-sucedidos em sequência",
    "garcom": "Assistências decisivas acumuladas",
    "maestro": "Controle do jogo e volume de passes",
    "muralha": "Balanços defensivos sem falha grave",
    "velocista": "Velocidade máxima em Partidas",
    "capitao": "Braçadeira em partidas oficiais",
    "lider": "Votos de confiança do grupo",
    "versatil": "Desempenho em múltiplas posições",
    "finalizador": "Conversão finalizações/gols",
    "passes": "Precisos em passes progressivos",
    "defesa": "Destaque em duelos defensivos",
    "estrategista": "Planos aplicados com resultado",
    "formador": "Atletas formados e promovidos",
    "def_esp": "Sistemas defensivos consistentes",
    "ataque_esp": "Sistemas ofensivos produtivos",
    "bola_parada": "Gols e assistências em bola parada",
    "analista": "Relatórios táticos publicados",
    "goleiros": "Trabalho especializado com goleiros",
    "base": "Tempo dedicado às categorias de base",
    "lider_grupo": "Grupo conduzido por temporada",
}

ATLETAS = ["artilheiro", "driblador", "garcom", "maestro", "muralha", "velocista",
           "capitao", "lider", "versatil", "finalizador", "passes", "defesa"]
TREINADORES = ["estrategista", "formador", "def_esp", "ataque_esp", "bola_parada",
               "analista", "goleiros", "base", "lider_grupo"]
TIER_DEFAULT = {"artilheiro": "ouro", "capitao": "elite", "maestro": "prata",
                "estrategista": "ouro", "lider_grupo": "elite"}


def emblema(picto, tier, label=None):
    """Emblema completo: base + pictograma + faixa de hierarquia."""
    td = TIER[tier]
    s = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">']
    s.append(f'<defs>{tier_defs(tier)}</defs>')
    s.append(shield_base(tier))
    s.append(f'<g transform="translate(60 50)" fill="none" stroke="{td["star"]}" '
             f'stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round">'
             f'<g transform="translate(-17 -17) scale(1.4167)">{P[picto]}</g></g>')
    s.append(band(tier))
    s.append('</svg>')
    return "".join(s)


for name in ATLETAS:
    t = TIER_DEFAULT.get(name, "bronze" if ATLETAS.index(name) < 4 else "prata")
    svg = emblema(name, t)
    open(os.path.join(OUT_A, f"{name}-{t}.svg"), "w").write(svg)

for name in TREINADORES:
    t = TIER_DEFAULT.get(name, "bronze" if TREINADORES.index(name) < 3 else "prata")
    svg = emblema(name, t)
    open(os.path.join(OUT_T, f"{name}-{t}.svg"), "w").write(svg)

# hierarquia do mesmo emblema --------------------------------------------------
for t in ["bronze", "prata", "ouro", "elite"]:
    svg = emblema("artilheiro", t)
    open(os.path.join(OUT_A, f"_hierarquia-artilheiro-{t}.svg"), "w").write(svg)

# ------------------------------------------------------------- prévias
prev, labels = [], []
for n in ATLETAS:
    t = TIER_DEFAULT.get(n, "bronze" if ATLETAS.index(n) < 4 else "prata")
    prev.append(open(os.path.join(OUT_A, f"{n}-{t}.svg")).read())
    labels.append(f"{n} · {t}")
sheet(prev, 6, 110, 124, 20, PAL["grafite"],
      os.path.join(BASE, "_previews", "emblemas-atletas.png"), labels, label_color="#B8E36A")

prev, labels = [], []
for n in TREINADORES:
    t = TIER_DEFAULT.get(n, "bronze" if TREINADORES.index(n) < 3 else "prata")
    prev.append(open(os.path.join(OUT_T, f"{n}-{t}.svg")).read())
    labels.append(f"{n} · {t}")
sheet(prev, 5, 110, 124, 20, PAL["grafite"],
      os.path.join(BASE, "_previews", "emblemas-treinadores.png"), labels, label_color="#B8E36A")

prev, labels = [], []
for t in ["bronze", "prata", "ouro", "elite"]:
    prev.append(open(os.path.join(OUT_A, f"_hierarquia-artilheiro-{t}.svg")).read())
    labels.append(t)
sheet(prev, 4, 110, 124, 20, PAL["papel"],
      os.path.join(BASE, "_previews", "emblemas-hierarquia.png"), labels)

print("emblemas OK")
