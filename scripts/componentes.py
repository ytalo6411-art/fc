#!/usr/bin/env python3
"""COLEÇÃO 02b — Componentes visuais de interface BAIRRO FC."""
import os
import sys
sys.path.insert(0, os.path.dirname(__file__))
from _common import PAL, BASE, raster, sheet

COMP = os.path.join(BASE, "02-interface", "componentes")
os.makedirs(COMP, exist_ok=True)

R = 12  # raio padrão de canto

# ---------------------------------------------------------------- primitivos
def btn(label, kind="principal", icon=None, w=168, h=46):
    if kind == "principal":
        fill, stroke, text = PAL["acao"], None, PAL["branco"]
    elif kind == "secundario":
        fill, stroke, text = "none", PAL["acao"], PAL["acao"]
    elif kind == "destrutivo":
        fill, stroke, text = PAL["alerta"], None, PAL["branco"]
    else:  # fantasma sobre escuro
        fill, stroke, text = "none", PAL["cinza"], PAL["papel"]
    s = f'<rect width="{w}" height="{h}" rx="{R - 3}" fill="{fill}"' + \
        (f' stroke="{stroke}" stroke-width="1.6"' if stroke else "") + "/>"
    tx = w / 2
    if icon:
        s += icon
        tx = w / 2 + 11
    s += (f'<text x="{tx}" y="{h / 2}" dominant-baseline="central" text-anchor="middle" '
          f'font-family="{PAL["FONT"]}" font-weight="700" font-size="15" '
          f'letter-spacing="0.4" fill="{text}">{label}</text>')
    return s


def btn_icon(path_d, kind="principal", size=46):
    if kind == "principal":
        fill, stroke = PAL["acao"], "none"
        ic = PAL["branco"]
    elif kind == "destrutivo":
        fill, stroke = PAL["alerta"], "none"
        ic = PAL["branco"]
    else:
        fill, stroke = "none", PAL["linha_clara"]
        ic = PAL["inst"]
    return (f'<rect width="{size}" height="{size}" rx="{R - 3}" fill="{fill}"'
            f'{" stroke=\"" + stroke + "\" stroke-width=\"1.6\"" if stroke != "none" else ""}/>'
            f'<g transform="translate({(size - 24) / 2} {(size - 24) / 2})" fill="none" '
            f'stroke="{ic}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'
            f'{path_d}</g>')


def input_field(placeholder, w=260, h=46, icon_d=None, value=None):
    s = f'<rect width="{w}" height="{h}" rx="{R - 3}" fill="{PAL["branco"]}" stroke="{PAL["linha_clara"]}" stroke-width="1.5"/>'
    tx = 16
    if icon_d:
        s += (f'<g transform="translate(14 {(h - 24) / 2})" fill="none" stroke="{PAL["cinza"]}" '
              f'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">{icon_d}</g>')
        tx = 46
    color = PAL["grafite"] if value else PAL["cinza"]
    s += (f'<text x="{tx}" y="{h / 2}" dominant-baseline="central" font-family="{PAL["FONT"]}" '
          f'font-size="14.5" fill="{color}">{value or placeholder}</text>')
    return s


def chip(label, kind="neutro"):
    colors = {"neutro": (PAL["superficie"], PAL["papel"]),
              "sucesso": ("#E4F3EA", PAL["acao"]),
              "alerta": ("#FAEFD9", "#9A6E1B"),
              "erro": ("#F9E3E3", PAL["alerta"]),
              "info": ("#E7EEE9", PAL["inst"])}
    bg, fg = colors[kind]
    w = 26 + len(label) * 8.4
    return (f'<rect width="{w:.0f}" height="26" rx="13" fill="{bg}"/>'
            f'<circle cx="13" cy="13" r="3.4" fill="{fg}"/>'
            f'<text x="23" y="13.5" dominant-baseline="central" font-family="{PAL["FONT"]}" '
            f'font-size="12" font-weight="600" fill="{fg}">{label}</text>')


def badge_dot(n=3):
    return (f'<rect width="40" height="46" rx="{R - 3}" fill="none" stroke="{PAL["linha_clara"]}" stroke-width="1.5"/>'
            f'<g transform="translate(8 11)" fill="none" stroke="{PAL["inst"]}" stroke-width="1.8" '
            f'stroke-linecap="round" stroke-linejoin="round">'
            f'<path d="M6.4 16.4v-5.2c0-3.4 2.4-5.9 5.6-5.9s5.6 2.5 5.6 5.9v5.2l1.7 2.2H4.7Z"/>'
            f'<path d="M10.3 20.9a1.9 1.9 0 0 0 3.4 0"/></g>'
            f'<circle cx="32" cy="12" r="8" fill="{PAL["alerta"]}"/>'
            f'<text x="32" y="12.5" dominant-baseline="central" text-anchor="middle" font-family="Arial" '
            f'font-size="10.5" font-weight="700" fill="{PAL["branco"]}">{n}</text>')


def modal(w=430, h=230, title="Confirmar avaliação", body="Defina as notas finais do atleta na sessão de hoje.", kind="info"):
    s = [f'<rect width="{w}" height="{h}" rx="16" fill="{PAL["superficie"] if kind != "claro" else PAL["branco"]}" '
         f'stroke="{PAL["grafite_alto"] if kind != "claro" else PAL["linha_clara"]}" stroke-width="1.5"/>']
    s.append(f'<text x="24" y="34" font-family="{PAL["FONT"]}" font-weight="800" font-size="17" '
             f'fill="{PAL["branco"] if kind != "claro" else PAL["grafite"]}">{title}</text>')
    s.append(f'<text x="24" y="58" font-family="{PAL["FONT"]}" font-size="13.5" fill="{PAL["cinza"]}">{body}</text>')
    s.append(f'<g transform="translate({w - 224} {h - 62})">{btn("Cancelar", "fantasma", w=104, h=42)}</g>')
    s.append(f'<g transform="translate({w - 112} {h - 62})">{btn("Confirmar", "principal", w=88, h=42)}</g>')
    return f'<g>{"".join(s)}</g>'


def progress(pct, w=220, color=None, h=8):
    color = color or PAL["acao"]
    return (f'<rect width="{w}" height="{h}" rx="{h / 2}" fill="{PAL["superficie"]}"/>'
            f'<rect width="{w * pct:.0f}" height="{h}" rx="{h / 2}" fill="{color}"/>')


def spinner(size=40, t=0):
    arc = (f'<path d="M {size / 2} 4 A {size / 2 - 4} {size / 2 - 4} 0 1 1 '
           f'{size / 2 - (size / 2 - 4) * 0.866:.1f} {size / 2 + (size / 2 - 4) * 0.5:.1f}" '
           f'fill="none" stroke="{PAL["claro"]}" stroke-width="3.6" stroke-linecap="round"/>')
    return (f'<rect width="{size}" height="{size}" fill="none"/>'
            f'<circle cx="{size / 2}" cy="{size / 2}" r="{size / 2 - 4}" fill="none" '
            f'stroke="{PAL["grafite_alto"]}" stroke-width="3.6"/>{arc}')


def sidebar(w=236, h=470, active="atletas"):
    items = [("inicio", "Início"), ("atletas", "Atletas"), ("academia", "Academia"),
             ("treinamentos", "Treinamentos"), ("prancheta", "Prancheta"), ("partidas", "Partidas"),
             ("olheiros", "Olheiros"), ("relatorios", "Relatórios"), ("configuracoes", "Config.")]
    from icones import I
    s = [f'<rect width="{w}" height="{h}" rx="16" fill="{PAL["grafite"]}"/>']
    s.append(f'<g transform="translate(18 20) scale(0.24)">{SYM_MINI}</g>')
    s.append(f'<text x="52" y="42" font-family="{PAL["FONT"]}" font-weight="800" font-size="16" '
             f'letter-spacing="1.5" fill="{PAL["branco"]}">BAIRRO FC</text>')
    s.append(f'<rect x="18" y="66" width="{w - 36}" height="1.5" fill="{PAL["grafite_alto"]}"/>')
    y = 88
    for key, label in items:
        act = key == active
        if act:
            s.append(f'<rect x="12" y="{y - 12}" width="{w - 24}" height="40" rx="10" fill="{PAL["inst"]}"/>')
            s.append(f'<rect x="12" y="{y - 12}" width="3.5" height="40" rx="1.7" fill="{PAL["destaque"]}"/>')
        col = PAL["branco"] if act else PAL["cinza"]
        s.append(f'<g transform="translate(24 {y - 12}) scale(1)" fill="none" stroke="{col}" '
                 f'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">{I[key]}</g>')
        s.append(f'<text x="58" y="{y + 4}" font-family="{PAL["FONT"]}" font-size="13.5" '
                 f'font-weight="{600 if act else 500}" fill="{col}">{label}</text>')
        y += 42
    return f'<g>{"".join(s)}</g>'


def navbar(w=470):
    from icones import I
    items = ["inicio", "partidas", "prancheta", "mensagens", "perfil"]
    labels = ["Início", "Partidas", "Tática", "Chat", "Perfil"]
    act = 0
    seg = w / len(items)
    s = [f'<rect width="{w}" height="64" rx="16" fill="{PAL["superficie"]}" stroke="{PAL["grafite_alto"]}" stroke-width="1.5"/>']
    for i, (k, lb) in enumerate(zip(items, labels)):
        cx = seg * i + seg / 2
        col = PAL["destaque"] if i == act else PAL["cinza"]
        s.append(f'<g transform="translate({cx - 12} 10)" fill="none" stroke="{col}" stroke-width="1.8" '
                 f'stroke-linecap="round" stroke-linejoin="round">{I[k]}</g>')
        s.append(f'<text x="{cx}" y="52" text-anchor="middle" font-family="{PAL["FONT"]}" '
                 f'font-size="10.5" font-weight="{700 if i == act else 500}" fill="{col}">{lb}</text>')
    return f'<g>{"".join(s)}</g>'


def tabs(w=380):
    s = [f'<rect width="{w}" height="44" rx="10" fill="{PAL["superficie"]}"/>']
    seg = w / 3
    s.append(f'<rect x="4" y="4" width="{seg - 8}" height="36" rx="8" fill="{PAL["inst"]}"/>')
    for i, t in enumerate(["Visão geral", "Atributos", "Histórico"]):
        col = PAL["branco"] if i == 0 else PAL["cinza"]
        s.append(f'<text x="{seg * i + seg / 2}" y="23" dominant-baseline="central" text-anchor="middle" '
                 f'font-family="{PAL["FONT"]}" font-size="13" font-weight="{700 if i == 0 else 500}" '
                 f'fill="{col}">{t}</text>')
    return f'<g>{"".join(s)}</g>'


def state_card(kind, icon_g, title, body, w=250, h=210):
    colors = {"sucesso": PAL["acao"], "erro": PAL["alerta"], "vazio": PAL["cinza"]}
    c = colors[kind]
    s = [f'<rect width="{w}" height="{h}" rx="16" fill="{PAL["superficie"]}" stroke="{PAL["grafite_alto"]}" stroke-width="1.5"/>']
    s.append(f'<g transform="translate({w / 2 - 26} 26)">{icon_g}</g>')
    s.append(f'<text x="{w / 2}" y="106" text-anchor="middle" font-family="{PAL["FONT"]}" '
             f'font-weight="700" font-size="15" fill="{PAL["branco"]}">{title}</text>')
    s.append(f'<text x="{w / 2}" y="126" text-anchor="middle" font-family="{PAL["FONT"]}" '
             f'font-size="12" fill="{PAL["cinza"]}">{body}</text>')
    lbl = {"sucesso": "Concluir", "erro": "Tentar de novo", "vazio": "Explorar atletas"}[kind]
    s.append(f'<g transform="translate({w / 2 - 70} {h - 64})">{btn(lbl, "principal" if kind != "vazio" else "secundario", w=140, h=42)}</g>')
    return f'<g>{"".join(s)}</g>'


# símbolo em miniatura p/ sidebar
SYM_MINI = ('<path fill="#FFFFFF" fill-rule="evenodd" d="M14 6 H98 V48 C98 76 82 96 56 109 '
            'C30 96 14 76 14 48 Z M37.5 22 H56.7 A17.92 16.64 0 0 1 56.7 55.28 H58.6 '
            'A17.28 15.36 0 0 1 58.6 86 H37.5 Z M50.3 32.24 H55.4 A6.4 6.4 0 0 1 55.4 45.04 H50.3 Z '
            'M50.3 64.24 H56.7 A6.4 6.4 0 0 1 56.7 77.04 H50.3 Z"/>'
            '<circle cx="80" cy="87" r="6.5" fill="#E6B04A"/>')

IC_SEARCH = ('<circle cx="10.9" cy="10.9" r="5.5"/><path d="M14.9 14.9 20.4 20.4"/>')
IC_BALL = ('<circle cx="12" cy="12" r="7.4"/><path d="M12 8.4 15.2 10.8 14 14.6H10L8.8 10.8Z"/>')

# ------------------------------------------------------------------ folha escura
D = PAL["grafite"]
rows = []
rows.append('<g transform="translate(30 24)"><text font-family="Arial" font-size="20" font-weight="800" fill="'
            + PAL["papel"] + '">BAIRRO FC — COMPONENTES · TEMA ESCURO</text></g>')

rows.append(f'<g transform="translate(30 64)">{btn("Iniciar treino", "principal")}</g>')
rows.append(f'<g transform="translate(214 64)">{btn("Ver relatório", "secundario")}</g>')
rows.append(f'<g transform="translate(398 64)">{btn("Remover atleta", "destrutivo")}</g>')
rows.append(f'<g transform="translate(582 64)">{btn("Filtrar", "fantasma")}</g>')
rows.append(f'<g transform="translate(706 64)">{btn_icon(IC_SEARCH, "principal")}</g>')
rows.append(f'<g transform="translate(764 64)">{btn_icon(IC_SEARCH, "secundario")}</g>')
rows.append(f'<g transform="translate(822 64)">{badge_dot(3)}</g>')

rows.append(f'<g transform="translate(30 130)">{input_field("Buscar atleta, equipe…", icon_d=IC_SEARCH, w=320)}</g>')
rows.append(f'<g transform="translate(370 130)">{input_field("Nome do atleta", value="Lucas M.", w=200)}</g>')
rows.append(f'<g transform="translate(590 130)">{input_field("Peso (kg)", w=150)}</g>')
rows.append(f'<text x="30" y="206" font-family="Arial" font-size="12" fill="{PAL["cinza"]}">seletor · filtro</text>')
rows.append(f'<g transform="translate(30 214)">{input_field("Posição", value="Meio-campista  ▾", w=170)}</g>')
rows.append(f'<g transform="translate(220 214)">{chip("Convocado", "sucesso")}</g>')
rows.append(f'<g transform="translate(342 214)">{chip("Em avaliação", "alerta")}</g>')
rows.append(f'<g transform="translate(480 214)">{chip("Lesionado", "erro")}</g>')
rows.append(f'<g transform="translate(600 214)">{chip("Verificado", "info")}</g>')

rows.append(f'<g transform="translate(30 268)">{modal()}</g>')
rows.append(f'<g transform="translate(490 268)">{modal(title="Falha ao salvar", body="Verifique a conexão e tente novamente.", kind="x")}</g>')

# alerta + notificação
rows.append(f'<g transform="translate(30 530)">'
            f'<rect width="430" height="64" rx="12" fill="#2A3A31" stroke="{PAL["destaque"]}" stroke-width="1.4"/>'
            f'<rect x="0" y="0" width="4" height="64" rx="2" fill="{PAL["acao"]}"/>'
            f'<text x="22" y="26" font-family="{PAL["FONT"]}" font-weight="700" font-size="13.5" fill="{PAL["branco"]}">Avaliação registrada</text>'
            f'<text x="22" y="46" font-family="{PAL["FONT"]}" font-size="12" fill="{PAL["cinza"]}">Os atributos do atleta foram atualizados.</text></g>')
rows.append(f'<g transform="translate(480 530)">'
            f'<rect width="430" height="64" rx="12" fill="#3A2C2C" stroke="{PAL["alerta"]}" stroke-width="1.4"/>'
            f'<rect x="0" y="0" width="4" height="64" rx="2" fill="{PAL["alerta"]}"/>'
            f'<text x="22" y="26" font-family="{PAL["FONT"]}" font-weight="700" font-size="13.5" fill="{PAL["branco"]}">Relatório pendente</text>'
            f'<text x="22" y="46" font-family="{PAL["FONT"]}" font-size="12" fill="{PAL["cinza"]}">Envie o parecer antes de sexta.</text></g>')

# navegação
rows.append(f'<g transform="translate(30 624)">{sidebar()}</g>')
rows.append(f'<g transform="translate(296 624)">{navbar()}</g>')
rows.append(f'<g transform="translate(296 712)">{tabs()}</g>')
rows.append(f'<g transform="translate(296 786)">{progress(0.72)}</g>'
            f'<g transform="translate(296 812)">{progress(0.35, color=PAL["ambar"])}</g>'
            f'<g transform="translate(296 838)">{progress(0.12, color=PAL["alerta"])}</g>')
rows.append(f'<g transform="translate(560 786)">{spinner()}</g>')
rows.append(f'<g transform="translate(620 786)">{spinner(28)}</g>')
rows.append(f'<text x="560" y="850" font-family="Arial" font-size="12" fill="{PAL["cinza"]}">carregamento</text>')

# estados
IC_EMPTY = (f'<g fill="none" stroke="{PAL["cinza"]}" stroke-width="1.6" stroke-linecap="round" '
            f'stroke-linejoin="round"><rect x="2" y="6" width="48" height="40" rx="6"/>'
            f'<path d="M14 24h24M26 18v12"/></g>')
IC_ERR = (f'<g fill="none" stroke="{PAL["alerta"]}" stroke-width="1.6" stroke-linecap="round" '
          f'stroke-linejoin="round"><circle cx="26" cy="26" r="22"/><path d="M26 14v14"/>'
          f'<circle cx="26" cy="34" r="1.6" fill="{PAL["alerta"]}"/></g>')
IC_OK = (f'<g fill="none" stroke="{PAL["acao"]}" stroke-width="1.8" stroke-linecap="round" '
         f'stroke-linejoin="round"><circle cx="26" cy="26" r="22"/><path d="M16 27l7 7 13-15"/></g>')
rows.append(f'<g transform="translate(296 880)">{state_card("vazio", IC_EMPTY,
    "Sem atletas na lista", "Convide atletas ou ajuste os filtros.")}</g>')
rows.append(f'<g transform="translate(566 880)">{state_card("erro", IC_ERR,
    "Erro ao carregar", "Não foi possível conectar ao servidor.")}</g>')
rows.append(f'<g transform="translate(836 880)">{state_card("sucesso", IC_OK,
    "Perfil publicado", "Seu card está visível para olheiros.")}</g>')

DARK_SHEET = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1120 1120" width="1120">'
              f'<rect width="1120" height="1120" fill="{D}"/>{"".join(rows)}</svg>')
open(os.path.join(COMP, "componentes-escuro.svg"), "w").write(DARK_SHEET)
raster(DARK_SHEET, os.path.join(COMP, "componentes-escuro.png"), 1120, 1120)

# ------------------------------------------------------------------ folha clara
L_rows = []
L_rows.append('<g transform="translate(30 24)"><text font-family="Arial" font-size="20" font-weight="800" fill="'
              + PAL["grafite"] + '">BAIRRO FC — COMPONENTES · TEMA CLARO</text></g>')
L_rows.append(f'<g transform="translate(30 64)">{btn("Iniciar treino", "principal")}</g>')
L_rows.append(f'<g transform="translate(214 64)">{btn("Ver relatório", "secundario")}</g>')
L_rows.append(f'<g transform="translate(398 64)">{btn("Remover atleta", "destrutivo")}</g>')
L_rows.append(f'<g transform="translate(30 130)">{input_field("Buscar atleta, equipe…", icon_d=IC_SEARCH, w=320)}</g>')
L_rows.append(f'<g transform="translate(370 130)">{input_field("Nome do atleta", value="Lucas M.", w=200)}</g>')

def chip_light(label, kind="neutro"):
    colors = {"neutro": (PAL["papel_sombra"], PAL["grafite"]),
              "sucesso": ("#E4F3EA", PAL["acao"]),
              "alerta": ("#FAEFD9", "#9A6E1B"),
              "erro": ("#F9E3E3", PAL["alerta"]),
              "info": ("#E7EEE9", PAL["inst"])}
    bg, fg = colors[kind]
    w = 26 + len(label) * 8.4
    return (f'<rect width="{w:.0f}" height="26" rx="13" fill="{bg}"/>'
            f'<circle cx="13" cy="13" r="3.4" fill="{fg}"/>'
            f'<text x="23" y="13.5" dominant-baseline="central" font-family="{PAL["FONT"]}" '
            f'font-size="12" font-weight="600" fill="{fg}">{label}</text>')

L_rows.append(f'<g transform="translate(30 196)">{chip_light("Convocado", "sucesso")}</g>')
L_rows.append(f'<g transform="translate(152 196)">{chip_light("Em avaliação", "alerta")}</g>')
L_rows.append(f'<g transform="translate(290 196)">{chip_light("Lesionado", "erro")}</g>')
L_rows.append(f'<g transform="translate(410 196)">{chip_light("Verificado", "info")}</g>')

L_rows.append(f'<g transform="translate(30 250)">'
              f'<rect width="430" height="64" rx="12" fill="{PAL["branco"]}" stroke="{PAL["linha_clara"]}" stroke-width="1.5"/>'
              f'<rect x="0" y="0" width="4" height="64" rx="2" fill="{PAL["acao"]}"/>'
              f'<text x="22" y="26" font-family="{PAL["FONT"]}" font-weight="700" font-size="13.5" fill="{PAL["grafite"]}">Avaliação registrada</text>'
              f'<text x="22" y="46" font-family="{PAL["FONT"]}" font-size="12" fill="{PAL["cinza"]}">Os atributos do atleta foram atualizados.</text></g>')

# modal claro
mw, mh = 430, 230
L_rows.append(f'<g transform="translate(490 250)">'
              f'<rect width="{mw}" height="{mh}" rx="16" fill="{PAL["branco"]}" stroke="{PAL["linha_clara"]}" stroke-width="1.5"/>'
              f'<text x="24" y="34" font-family="{PAL["FONT"]}" font-weight="800" font-size="17" fill="{PAL["grafite"]}">Confirmar avaliação</text>'
              f'<text x="24" y="58" font-family="{PAL["FONT"]}" font-size="13.5" fill="{PAL["cinza"]}">Defina as notas finais do atleta na sessão de hoje.</text>'
              f'<g transform="translate({mw - 200} {mh - 62})">{btn("Cancelar", "secundario", w=94, h=42)}</g>'
              f'<g transform="translate({mw - 98} {mh - 62})">{btn("Confirmar", "principal", w=74, h=42)}</g></g>')

# tabs clara + progress
L_rows.append(f'<g transform="translate(30 360)">'
              f'<rect width="380" height="44" rx="10" fill="{PAL["papel_sombra"]}"/>'
              f'<rect x="4" y="4" width="118" height="36" rx="8" fill="{PAL["branco"]}" stroke="{PAL["linha_clara"]}" stroke-width="1"/>'
              f'<text x="65" y="23" dominant-baseline="central" text-anchor="middle" font-family="{PAL["FONT"]}" font-size="13" font-weight="700" fill="{PAL["grafite"]}">Visão geral</text>'
              f'<text x="193" y="23" dominant-baseline="central" text-anchor="middle" font-family="{PAL["FONT"]}" font-size="13" fill="{PAL["cinza"]}">Atributos</text>'
              f'<text x="317" y="23" dominant-baseline="central" text-anchor="middle" font-family="{PAL["FONT"]}" font-size="13" fill="{PAL["cinza"]}">Histórico</text></g>')
L_rows.append(f'<g transform="translate(30 440)"><rect width="220" height="8" rx="4" fill="{PAL["papel_sombra"]}"/>'
              f'<rect width="158" height="8" rx="4" fill="{PAL["acao"]}"/></g>')
IC_EMPTY_L = (f'<g fill="none" stroke="{PAL["cinza"]}" stroke-width="1.6" stroke-linecap="round" '
              f'stroke-linejoin="round"><rect x="2" y="6" width="48" height="40" rx="6"/>'
              f'<path d="M14 24h24M26 18v12"/></g>')
L_rows.append(f'<g transform="translate(30 500)">{state_card("vazio", IC_EMPTY_L, "Sem atletas na lista", "Convide atletas ou ajuste os filtros.")}</g>')

LIGHT_SHEET = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1120 760" width="1120">'
               f'<rect width="1120" height="760" fill="{PAL["papel"]}"/>{"".join(L_rows)}</svg>')
open(os.path.join(COMP, "componentes-claro.svg"), "w").write(LIGHT_SHEET)
raster(LIGHT_SHEET, os.path.join(COMP, "componentes-claro.png"), 1120, 760)

print("componentes OK")
