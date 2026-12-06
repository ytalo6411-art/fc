#!/usr/bin/env python3
"""COLEÇÕES 04 e 05 — Cartas esportivas BAIRRO FC.

Template paramétrico 420×560. Zonas: cabeçalho (overall/posição/escudo),
área de arte (pictograma de posição), nome, atributos, emblemas, rodapé.
Pictogramas construídos com primitivas (pose característica por posição);
bola em âmbar como acento funcional. Dados claramente fictícios.
"""
import os
import sys
sys.path.insert(0, os.path.dirname(__file__))
from _common import PAL, BASE, sheet

OUTA = os.path.join(BASE, "04-cartas-atletas", "svg")
OUTT = os.path.join(BASE, "05-cartas-treinadores", "svg")
os.makedirs(OUTA, exist_ok=True); os.makedirs(OUTT, exist_ok=True)

CW, CH = 420, 560
FONT = PAL["FONT"]

# ------------------------------------------------------- pictogramas (200×220)
def _figure(head, trunk, arms, legs, fill, ball=None, extra=""):
    s = [f'<g fill="none" stroke="{fill}" stroke-linecap="round" stroke-linejoin="round">']
    for d, w in legs:
        s.append(f'<path d="{d}" stroke-width="{w}"/>')
    s.append(f'<path d="{trunk[0]}" stroke-width="{trunk[1]}"/>')
    for d, w in arms:
        s.append(f'<path d="{d}" stroke-width="{w}"/>')
    s.append('</g>')
    hx, hy, hr = head
    s.append(f'<circle cx="{hx}" cy="{hy}" r="{hr}" fill="{fill}"/>')
    if ball:
        bx, by = ball
        s.append(f'<circle cx="{bx}" cy="{by}" r="11" fill="{PAL["ambar"]}" stroke="{fill}" stroke-width="2.5"/>')
    s.append(extra)
    return "".join(s)

POSES = {
    "ATA": dict(  # chute
        head=(118, 34, 15), trunk=("M112 52 L96 112", 26),
        arms=[("M106 64 L74 78 L60 100", 13), ("M114 62 L148 70 L170 56", 13)],
        legs=[("M96 112 L92 150 L80 186", 15), ("M98 112 L138 138 L176 150", 15)],
        ball=(199, 158)),
    "MEI": dict(  # passe
        head=(100, 30, 15), trunk=("M100 48 L100 110", 26),
        arms=[("M92 60 L64 88 L60 112", 13), ("M108 60 L140 74 L164 70", 13)],
        legs=[("M92 110 L84 150 L86 190", 15), ("M108 110 L120 150 L112 190", 15)],
        ball=(152, 196)),
    "DEF": dict(  # postura defensiva
        head=(100, 44, 15), trunk=("M100 62 L100 118", 26),
        arms=[("M88 68 L56 96 L44 124", 13), ("M112 68 L144 96 L156 124", 13)],
        legs=[("M92 118 L76 156 L70 190", 15), ("M108 118 L124 156 L130 190", 15)],
        ball=None),
    "GOL": dict(  # braços em Y
        head=(100, 50, 15), trunk=("M100 68 L100 122", 26),
        arms=[("M88 74 L62 40 L52 14", 13), ("M112 74 L138 40 L148 14", 13)],
        legs=[("M92 122 L82 158 L84 192", 15), ("M108 122 L118 158 L116 192", 15)],
        ball=(166, 40)),
    "DEV": dict(  # condução jovem
        head=(100, 30, 15), trunk=("M100 48 L100 110", 26),
        arms=[("M92 60 L66 90 L62 114", 13), ("M108 60 L134 80 L146 102", 13)],
        legs=[("M92 110 L82 150 L84 190", 15), ("M108 110 L124 148 L134 188", 15)],
        ball=(162, 200)),
}


def picto(pos, fill):
    p = POSES[pos]
    inner = _figure(p["head"], p["trunk"], p["arms"], p["legs"], fill, p["ball"])
    # linha de chão sutil para ancorar a figura
    ground = f'<line x1="10" y1="206" x2="190" y2="206" stroke="{fill}" stroke-width="3" opacity="0.15" stroke-linecap="round"/>'
    return f'<g transform="translate(80 112) scale(1.15)">{ground}{inner}</g>'


# --------------------------------------------------------------- helpers
def star5(cx, cy, r, fill):
    import math
    pts = []
    for i in range(10):
        a = -math.pi / 2 + i * math.pi / 5
        rr = r if i % 2 == 0 else r * 0.45
        pts.append(f"{cx + rr * math.cos(a):.2f},{cy + rr * math.sin(a):.2f}")
    return f'<polygon points="{" ".join(pts)}" fill="{fill}"/>'


SHIELD_D = "M14 6 H98 V48 C98 76 82 96 56 109 C30 96 14 76 14 48 Z"


def mini_escudo(cx, cy, sc, fill, ball=None, stroke=None):
    out = (f'<g transform="translate({cx - 56 * sc} {cy - 60 * sc}) scale({sc})">'
           f'<path fill="{fill}"' + (f' stroke="{stroke}" stroke-width="{3 / sc:.1f}"' if stroke else "") +
           f' d="{SHIELD_D}"/></g>')
    if ball:
        out += f'<circle cx="{cx + 24 * sc}" cy="{cy + 30 * sc}" r="{6.5 * sc}" fill="{ball}"/>'
    return out


def chip_txt(x, y, w, label, bg, fg, fs=11.5, h=22, bold=600):
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{h/2}" fill="{bg}"/>'
            f'<text x="{x + w/2}" y="{y + h/2 + 0.5}" dominant-baseline="central" text-anchor="middle" '
            f'font-family="{FONT}" font-size="{fs}" font-weight="{bold}" fill="{fg}">{label}</text>')


def emblem_slot(cx, cy, tier):
    colors = {"bronze": "#8C5A3C", "prata": "#A8B0AC", "ouro": "#D9A83F", "elite": PAL["claro"]}
    c = colors.get(tier, "#8C5A3C")
    ring = PAL["ambar"] if tier == "elite" else c
    return (f'<circle cx="{cx}" cy="{cy}" r="15" fill="{PAL["superficie"]}" stroke="{c}" stroke-width="2.5"/>'
            f'<g fill="none" stroke="{c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'
            f'<path d="M{cx-6} {cy+2} l3.4 2.6 4.6-5.6" transform="translate(0 2)"/></g>'
            + star5(cx, cy - 7, 3, ring))


# --------------------------------------------------------------- carta
def carta(cfg):
    v = cfg["variante"]
    S = []
    if v == "desenvolvimento":
        base, panel, frame = PAL["papel"], PAL["branco"], "#DDE3D5"
        ink, sub = PAL["grafite"], "#6B756E"
        accent, header = PAL["inst"], "#EAEDE4"
        art_bg = "#DFE5D8"
    elif v == "destaque":
        base, panel, frame = "#191f1c", PAL["superficie"], PAL["ambar"]
        ink, sub = PAL["branco"], PAL["cinza"]
        accent, header = PAL["ambar"], "#1B2420"
        art_bg = "#202A24"
    elif v == "especial":
        base, panel, frame = "#0E2C21", "#123A2C", PAL["claro"]
        ink, sub = PAL["branco"], "#A9C0B4"
        accent, header = PAL["destaque"], "#0B3325"
        art_bg = "#0F3125"
    else:
        base, panel, frame = PAL["grafite"], PAL["superficie"], PAL["grafite_alto"]
        ink, sub = PAL["branco"], PAL["cinza"]
        accent, header = PAL["acao"], "#1B2420"
        art_bg = "#202A24"

    pos_color = {"GOL": PAL["ambar"], "DEF": "#8FA9A0", "MEI": PAL["claro"], "ATA": PAL["destaque"],
                 "DEV": PAL["claro"]}[cfg["pos"]]

    S.append(f'<rect width="{CW}" height="{CH}" rx="20" fill="{base}" stroke="{frame}" stroke-width="3"/>')
    S.append(f'<path d="M0 0 H{CW} V96 L{CW-140} 96 Z" fill="{header}"/>')
    for i in range(6):
        x = 250 + i * 30
        S.append(f'<path d="M{x} 0 L{x-90} 96" stroke="{ink}" stroke-width="2" opacity="0.05"/>')
    # barra de posição (diferenciação funcional por posição)
    S.append(f'<path d="M0 20 V540" stroke="{pos_color}" stroke-width="6" opacity="0.9" '
             f'transform="translate(3 0)" stroke-linecap="round"/>')

    # cabeçalho
    S.append(f'<text x="28" y="52" font-family="{FONT}" font-weight="800" font-size="46" fill="{accent}">{cfg["overall"]}</text>')
    S.append(f'<text x="30" y="72" font-family="{FONT}" font-weight="700" font-size="15" letter-spacing="2" fill="{pos_color}">{cfg["pos_label"]}</text>')
    S.append(f'<circle cx="{CW-62}" cy="48" r="30" fill="{panel}" stroke="{frame}" stroke-width="1.5"/>')
    S.append(mini_escudo(CW - 62, 48, 0.34, PAL["inst"], PAL["ambar"], stroke="#5B6B60"))

    # área de arte
    S.append(f'<rect x="16" y="104" width="{CW-32}" height="270" rx="14" fill="{art_bg}"/>')
    S.append(f'<clipPath id="art"><rect x="16" y="104" width="{CW-32}" height="270" rx="14"/></clipPath>')
    S.append('<g clip-path="url(#art)">')
    S.append(f'<path d="M16 374 L{CW-16} 200 V374 Z" fill="{accent}" opacity="0.10"/>')
    S.append(f'<path d="M16 374 L200 130 V374 Z" fill="{ink}" opacity="0.04"/>')
    S.append(picto(cfg["pos"], cfg.get("sil_color") or ink))
    S.append('</g>')
    val = cfg["valid"]
    val_color = {"verificado": PAL["acao"], "pend_1": PAL["ambar"], "pend_2": PAL["cinza"]}[val]
    val_lbl = {"verificado": "VERIFICADO", "pend_1": "VALIDAÇÃO 1/2", "pend_2": "NÃO VALIDADO"}[val]
    S.append(chip_txt(30, 118, 118, val_lbl, val_color, PAL["branco"] if val != "pend_2" else PAL["grafite"], fs=10, bold=700))

    S.append(chip_txt(30, 340, 96, f'{cfg["idade"]} anos', panel, ink))
    S.append(chip_txt(134, 340, 96, cfg["cat"], accent, PAL["branco"] if v != "especial" else PAL["grafite"]))

    S.append(f'<text x="28" y="408" font-family="{FONT}" font-weight="800" font-size="27" letter-spacing="0.5" fill="{ink}">{cfg["nome"]}</text>')

    labels = ["VEL", "FIN", "PAS", "DRI", "DEF", "FIS"]
    ax, ay, aw = 28, 424, (CW - 56 - 5 * 10) / 6
    S.append(f'<rect x="20" y="418" width="{CW-40}" height="66" rx="12" fill="{panel}" stroke="{frame}" stroke-width="1.2"/>')
    for i, (lab, val_) in enumerate(zip(labels, cfg["attrs"])):
        x = ax + i * (aw + 10)
        S.append(f'<text x="{x + aw/2}" y="437" text-anchor="middle" font-family="{FONT}" font-size="10" letter-spacing="1" fill="{sub}">{lab}</text>')
        S.append(f'<text x="{x + aw/2}" y="456" text-anchor="middle" font-family="{FONT}" font-weight="800" font-size="19" fill="{ink}">{val_}</text>')
        pct = (val_ - 30) / 65
        S.append(f'<rect x="{x + 6}" y="466" width="{aw - 12}" height="4" rx="2" fill="{base}"/>')
        col = PAL["destaque"] if val_ >= 80 else (accent if val_ >= 70 else PAL["cinza"])
        S.append(f'<rect x="{x + 6}" y="466" width="{max(6, (aw - 12) * pct):.0f}" height="4" rx="2" fill="{col}"/>')

    S.append(f'<text x="28" y="512" font-family="{FONT}" font-size="10" letter-spacing="1.5" fill="{sub}">EMBLEMAS</text>')
    for i, t in enumerate(cfg["emblems"][:3]):
        S.append(emblem_slot(40 + i * 36, 528, t))

    S.append(mini_escudo(CW - 34, 520, 0.115, PAL["inst"], PAL["ambar"]))
    S.append(f'<text x="{CW - 16}" y="542" text-anchor="end" font-family="{FONT}" font-size="9" letter-spacing="1.5" fill="{sub}">BAIRRO FC</text>')
    return "".join(S)


def wrap(svg):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {CW} {CH}">{svg}</svg>'


AT = [
    dict(arq="carta-classica", variante="classica", pos="MEI", pos_label="MEIO-CAMPISTA",
         overall=78, nome="L. MARTINS", idade=21, cat="SUB-23",
         attrs=[76, 71, 82, 84, 58, 69], emblems=["ouro", "prata"], valid="verificado"),
    dict(arq="carta-destaque", variante="destaque", pos="ATA", pos_label="ATACANTE",
         overall=84, nome="R. ALVES", idade=24, cat="PROFISSIONAL",
         attrs=[88, 85, 74, 80, 45, 72], emblems=["elite", "ouro", "prata"], valid="verificado"),
    dict(arq="carta-especial", variante="especial", pos="ATA", pos_label="ATACANTE",
         overall=88, nome="D. COSTA", idade=26, cat="PROFISSIONAL",
         attrs=[90, 89, 80, 86, 50, 78], emblems=["elite", "elite", "ouro"], valid="verificado"),
    dict(arq="carta-goleiro", variante="classica", pos="GOL", pos_label="GOLEIRO",
         overall=80, nome="P. ROCHA", idade=29, cat="PROFISSIONAL",
         attrs=[62, 30, 70, 55, 84, 81], emblems=["ouro"], valid="verificado"),
    dict(arq="carta-defensor", variante="classica", pos="DEF", pos_label="ZAGUEIRO",
         overall=79, nome="M. SOUZA", idade=25, cat="PROFISSIONAL",
         attrs=[70, 42, 66, 60, 86, 85], emblems=["prata", "bronze"], valid="pend_1"),
    dict(arq="carta-meio-campista", variante="classica", pos="MEI", pos_label="MEIO-CAMPISTA",
         overall=75, nome="J. PEREIRA", idade=19, cat="SUB-20",
         attrs=[74, 68, 83, 79, 61, 66], emblems=["prata"], valid="pend_1"),
    dict(arq="carta-atacante", variante="classica", pos="ATA", pos_label="ATACANTE",
         overall=72, nome="C. LIMA", idade=18, cat="SUB-20",
         attrs=[82, 76, 60, 71, 38, 64], emblems=["bronze"], valid="pend_2"),
    dict(arq="carta-desenvolvimento", variante="desenvolvimento", pos="DEV", pos_label="MEIO-CAMPISTA",
         overall=64, nome="T. DIAS", idade=16, cat="SUB-17",
         attrs=[68, 58, 65, 66, 45, 55], emblems=["bronze"], valid="pend_2", sil_color="#3D4A42"),
]

for c in AT:
    open(os.path.join(OUTA, c["arq"] + ".svg"), "w").write(wrap(carta(c)))

verso = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {CW} {CH}">
<rect width="{CW}" height="{CH}" rx="20" fill="{PAL['inst']}"/>
<path d="M0 0 H{CW} V120 L0 150 Z" fill="#0E2C21"/>
{mini_escudo(CW/2, 80, 0.42, PAL['branco'], PAL['ambar'])}
<text x="{CW/2}" y="150" text-anchor="middle" font-family="{FONT}" font-size="12" letter-spacing="4" fill="{PAL['claro']}">BAIRRO FC</text>
<text x="{CW/2}" y="178" text-anchor="middle" font-family="{FONT}" font-size="22" font-weight="800" fill="#FFFFFF">CARTA DO ATLETA</text>
<g font-family="{FONT}" font-size="12.5" fill="#C9D6CD">
  <text x="40" y="230">Atributos refletem avaliações registradas</text>
  <text x="40" y="252">por treinadores verificados na plataforma.</text>
  <text x="40" y="290" fill="#FFFFFF" font-weight="700">ZONAS RESERVADAS</text>
  <rect x="40" y="304" width="340" height="64" rx="10" fill="#0B3325" stroke="#1C5540"/>
  <text x="56" y="330" fill="#9CA3A0">HISTÓRICO DE PARTIDAS</text>
  <text x="56" y="350" fill="#9CA3A0">últimos 5 jogos · minutos · notas</text>
  <rect x="40" y="380" width="340" height="64" rx="10" fill="#0B3325" stroke="#1C5540"/>
  <text x="56" y="406" fill="#9CA3A0">EVOLUÇÃO DO OVERALL</text>
  <text x="56" y="426" fill="#9CA3A0">linha de tempo por temporada</text>
  <rect x="40" y="456" width="340" height="52" rx="10" fill="#0B3325" stroke="#1C5540"/>
  <text x="56" y="486" fill="#9CA3A0">SELO DE VALIDAÇÃO E ASSINATURAS</text>
</g>
</svg>'''
open(os.path.join(OUTA, "carta-verso-modelo.svg"), "w").write(verso)


# --------------------------------------------------------------- treinadores
def picto_treinador(fill):
    arms = [("M92 60 L68 92 L66 116", 13), ("M108 60 L136 88 L136 108", 13)]
    legs = [("M92 110 L86 150 L88 190", 15), ("M108 110 L114 150 L112 190", 15)]
    prancheta = (f'<g transform="rotate(8 137 113)">'
                 f'<rect x="124" y="96" width="26" height="34" rx="4" fill="{PAL["claro"]}" stroke="{fill}" stroke-width="3"/>'
                 f'<circle cx="132" cy="104" r="2.2" fill="{fill}"/>'
                 f'<circle cx="142" cy="112" r="2.2" fill="{fill}"/>'
                 f'<circle cx="133" cy="120" r="2.2" fill="{fill}"/></g>')
    inner = _figure((100, 30, 15), ("M100 48 L100 110", 26), arms, legs, fill, None, prancheta)
    ground = f'<line x1="30" y1="206" x2="170" y2="206" stroke="{fill}" stroke-width="3" opacity="0.15" stroke-linecap="round"/>'
    return f'<g transform="translate(80 118) scale(1.15)">{ground}{inner}</g>'


def carta_treinador(nome, esp, formacao, categorias, competencias, tiers, valid):
    S = [f'<rect width="{CW}" height="{CH}" rx="20" fill="{PAL['grafite']}" stroke="{PAL['grafite_alto']}" stroke-width="3"/>']
    S.append(f'<path d="M0 0 H{CW} V96 L{CW-140} 96 Z" fill="#1B2420"/>')
    S.append(f'<text x="28" y="52" font-family="{FONT}" font-weight="800" font-size="20" fill="{PAL['claro']}">COMISSÃO TÉCNICA</text>')
    S.append(f'<text x="30" y="74" font-family="{FONT}" font-size="13" letter-spacing="2" fill="{PAL['cinza']}">{esp}</text>')
    S.append(f'<circle cx="{CW-62}" cy="48" r="30" fill="{PAL['superficie']}" stroke="{PAL['grafite_alto']}"/>')
    S.append(mini_escudo(CW - 62, 48, 0.34, PAL["inst"], PAL["ambar"], stroke="#5B6B60"))
    S.append(f'<rect x="16" y="104" width="{CW-32}" height="240" rx="14" fill="#202A24"/>')
    S.append(f'<clipPath id="artt"><rect x="16" y="104" width="{CW-32}" height="240" rx="14"/></clipPath>')
    S.append(f'<g clip-path="url(#artt)"><path d="M16 344 L{CW-16} 180 V344 Z" fill="{PAL['acao']}" opacity="0.08"/>')
    S.append(picto_treinador("#8FA396"))
    S.append('</g>')
    vcol = PAL["acao"] if valid else PAL["ambar"]
    S.append(chip_txt(30, 118, 118, "VERIFICADO" if valid else "VALIDAÇÃO 1/2", vcol, "#FFFFFF", fs=10, bold=700))
    S.append(chip_txt(30, 312, 110, formacao, PAL["inst"], PAL["branco"], fs=11.5, bold=700))
    S.append(f'<text x="28" y="384" font-family="{FONT}" font-weight="800" font-size="25" fill="#FFFFFF">{nome}</text>')
    x = 28
    for cat in categorias:
        w = 14 + len(cat) * 7.2
        S.append(chip_txt(x, 398, w, cat, PAL["superficie"], PAL["papel"], fs=10.5))
        x += w + 8
    S.append(f'<text x="28" y="446" font-family="{FONT}" font-size="10" letter-spacing="1.5" fill="{PAL['cinza']}">COMPETÊNCIAS</text>')
    x = 28
    y = 456
    for comp in competencias:
        w = 16 + len(comp) * 6.4
        if x + w > CW - 28:
            x = 28; y += 28
        S.append(chip_txt(x, y, w, comp, "#26312A", PAL["claro"], fs=10.5))
        x += w + 8
    S.append(f'<text x="28" y="516" font-family="{FONT}" font-size="10" letter-spacing="1.5" fill="{PAL['cinza']}">EMBLEMAS</text>')
    for i, t in enumerate(tiers[:3]):
        S.append(emblem_slot(40 + i * 36, 532, t))
    S.append(mini_escudo(CW - 34, 524, 0.115, PAL["inst"], PAL["ambar"]))
    S.append(f'<text x="{CW - 16}" y="546" text-anchor="end" font-family="{FONT}" font-size="9" letter-spacing="1.5" fill="{PAL['cinza']}">BAIRRO FC</text>')
    return "".join(S)


TC = [
    ("carta-treinador-estrategista", "A. FIGUEIREDO", "ESTRATEGISTA", "4-3-3",
     ["PROFISSIONAL", "SUB-20"], ["Planejamento", "Transições", "Pressão alta"], ["ouro", "prata"], True),
    ("carta-treinador-base", "M. CASTRO", "FORMADOR DE TALENTOS", "4-4-2",
     ["SUB-15", "SUB-17"], ["Desenvolvimento", "Fundamentos"], ["prata"], True),
    ("carta-treinador-goleiros", "R. NASCIMENTO", "ESPECIALISTA EM GOLEIROS", "—",
     ["PROFISSIONAL", "SUB-20"], ["Técnica individual", "Bola parada"], ["bronze"], False),
]
for arq, nome, esp, form, cats, comps, tiers, valid in TC:
    open(os.path.join(OUTT, arq + ".svg"), "w").write(wrap(carta_treinador(nome, esp, form, cats, comps, tiers, valid)))

prev = [open(os.path.join(OUTA, c["arq"] + ".svg")).read() for c in AT]
sheet(prev, 4, 250, 336, 22, "#0F1512", os.path.join(BASE, "_previews", "cartas-atletas.png"))
prev = [open(os.path.join(OUTT, a + ".svg")).read() for a, *_ in TC]
sheet(prev, 3, 250, 336, 22, "#0F1512", os.path.join(BASE, "_previews", "cartas-treinadores.png"))
print("cartas v2 OK")
