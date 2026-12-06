#!/usr/bin/env python3
"""COLEÇÃO 02 — Ícones e componentes de interface BAIRRO FC.

Família de ícones: grade 24×24, traço 1.8, cantos arredondados, um único
estilo. Variantes: linear (claro/escuro), duotone. Sprite SVG incluída.
Componentes: botões, campos, etiquetas, alertas, navegação, estados.
"""
import os
import sys
import math
sys.path.insert(0, os.path.dirname(__file__))
from _common import PAL, BASE, raster, sheet

OUT = os.path.join(BASE, "02-interface", "icones", "svg")
SPR = os.path.join(BASE, "02-interface", "icones", "sprite")
COMP = os.path.join(BASE, "02-interface", "componentes")
for d in (OUT, SPR, COMP):
    os.makedirs(d, exist_ok=True)

SW = 1.8


def icon(body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">'
            f'<g fill="none" stroke="{PAL["inst"]}" stroke-width="{SW}" '
            f'stroke-linecap="round" stroke-linejoin="round">{body}</g></svg>')


def dot(cx, cy, r=1.5, color=None):
    return f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{color or PAL["inst"]}" stroke="none"/>'


I = {}

I["inicio"] = ('<path d="M4.5 11.2 12 4.6l7.5 6.6"/>'
               '<path d="M6.2 9.8V19.4h11.6V9.8"/>'
               + dot(12, 15.6, 1.6))

I["perfil"] = ('<circle cx="12" cy="8.2" r="3.4"/>'
               '<path d="M5.6 19.6c.4-3.6 3-5.4 6.4-5.4s6 1.8 6.4 5.4"/>')

I["atletas"] = ('<circle cx="9.2" cy="7.6" r="2.9"/>'
                '<path d="M3.8 19.2c.3-3.3 2.4-4.9 5.4-4.9 3 0 5.1 1.6 5.4 4.9"/>'
                '<circle cx="16.6" cy="8.9" r="2.3"/>'
                '<path d="M16.4 13.9c2.4.1 4 1.5 4.3 4.2"/>')

I["academia"] = ('<path d="M8.6 12h6.8"/>'
                 '<rect x="5.4" y="8.2" width="2.6" height="7.6" rx="1"/>'
                 '<rect x="16" y="8.2" width="2.6" height="7.6" rx="1"/>'
                 '<path d="M2.9 10.6v2.8M21.1 10.6v2.8"/>')

I["treinamentos"] = ('<path d="M9.8 14.6 11.7 7.4h.6l1.9 7.2"/>'
                     '<path d="M7.4 14.6h9.2l.7 2.6H6.7Z"/>'
                     + dot(19.3, 8.6, 1.5))

I["estrategia"] = ('<circle cx="5.6" cy="17.4" r="1.7"/>'
                   '<circle cx="18.4" cy="17.4" r="1.7"/>'
                   '<circle cx="12" cy="6.6" r="1.7"/>'
                   '<path d="M6.8 15.9 10.8 8.5M13.2 8.3l4 7.6"/>')

I["prancheta"] = ('<rect x="4.8" y="4.6" width="14.4" height="16.4" rx="2.2"/>'
                  '<rect x="9.4" y="2.6" width="5.2" height="3.6" rx="1.2"/>'
                  '<path d="M8.2 11.4l2.2 2.2M10.4 11.4l-2.2 2.2"/>'
                  '<circle cx="15.6" cy="12.5" r="1.5"/>'
                  '<path d="M8.6 17.4l3.2-2.6"/>')

I["partidas"] = ('<circle cx="8.9" cy="14.7" r="4.7"/>'
                 '<path d="M12.9 12.1l5.6-3.9a2.2 2.2 0 0 1 2.6 3.6l-5 3.4"/>'
                 + dot(8.9, 14.7, 1.4))

I["agenda"] = ('<rect x="4.6" y="5.4" width="14.8" height="15" rx="2.2"/>'
               '<path d="M8.4 3.6v3.4M15.6 3.6v3.4M4.6 10h14.8"/>'
               + dot(12, 14.8, 1.7))

I["avaliacoes"] = ('<rect x="5.8" y="4.4" width="12.4" height="16.6" rx="2.2"/>'
                   '<rect x="9.6" y="2.6" width="4.8" height="3.6" rx="1.2"/>'
                   '<path d="m12 10.7 1.15 2.33 2.57.37-1.86 1.82.44 2.56L12 16.58l-2.3 1.2.44-2.56-1.86-1.82 2.57-.37Z"/>')

I["cartas"] = ('<rect x="5" y="4.4" width="9.4" height="13.2" rx="2"/>'
               '<rect x="9.6" y="6.8" width="9.4" height="13.2" rx="2"/>'
               '<path d="m14.3 12 .8 1.6 1.8.26-1.3 1.27.3 1.79-1.6-.84-1.6.84.3-1.79-1.3-1.27 1.8-.26Z"/>')

I["emblemas"] = ('<path d="M12 2.8 19 5.4v6.2c0 4.6-2.9 7.7-7 9.6-4.1-1.9-7-5-7-9.6V5.4Z"/>'
                 '<path d="m12 7.6 1.3 2.6 2.9.42-2.1 2.05.5 2.88L12 14.18l-2.6 1.37.5-2.88-2.1-2.05 2.9-.42Z"/>')

I["uniformes"] = ('<path d="M9 3.6c.8.9 1.7 1.3 3 1.3s2.2-.4 3-1.3l4.6 2.5-1.7 3.4-2.4-1.2v11.1H8.5V8.3L6.1 9.5 4.4 6.1Z"/>'
                  '<path d="M12 8.6v9.8" stroke-dasharray="2.2 2.6"/>')

I["olheiros"] = ('<circle cx="7.3" cy="15.1" r="3.3"/>'
                 '<circle cx="16.7" cy="15.1" r="3.3"/>'
                 '<path d="M10.6 14.2c.5-.6 1-.9 1.4-.9s.9.3 1.4.9"/>'
                 '<path d="M5.3 12.4V9.8a1.6 1.6 0 0 1 1.6-1.6h.8a1.6 1.6 0 0 1 1.6 1.6v2M14.7 12.4V9.8a1.6 1.6 0 0 1 1.6-1.6h.8a1.6 1.6 0 0 1 1.6 1.6v2"/>')

I["relatorios"] = ('<path d="M6.4 3.4h7.2l4 4v13.2H6.4Z"/>'
                   '<path d="M13.6 3.4V7.6h4"/>'
                   '<path d="M9.6 16.6v-3.2M12.4 16.6v-5.2M15.2 16.6v-2"/>')

I["configuracoes"] = ('<circle cx="12" cy="12" r="3.1"/>'
                      '<circle cx="12" cy="12" r="6.9"/>'
                      '<path d="M12 2.6v2.5M12 18.9v2.5M2.6 12h2.5M18.9 12h2.5M5.4 5.4 7.2 7.2M16.8 16.8l1.8 1.8M18.6 5.4l-1.8 1.8M7.2 16.8l-1.8 1.8"/>')

I["notificacoes"] = ('<path d="M6.4 16.4v-5.2c0-3.4 2.4-5.9 5.6-5.9s5.6 2.5 5.6 5.9v5.2l1.7 2.2H4.7Z"/>'
                     '<path d="M10.3 20.9a1.9 1.9 0 0 0 3.4 0"/>')

I["pesquisa"] = ('<circle cx="10.9" cy="10.9" r="5.5"/>'
                 '<path d="M14.9 14.9 20.4 20.4"/>')

I["filtragem"] = ('<path d="M4.2 5.4h15.6l-5.9 6.8v5.6l-3.8 1.9v-7.5Z"/>')

I["historico"] = ('<path d="M12 4.6a7.4 7.4 0 1 1-7.1 5.3"/>'
                  '<path d="M4.6 5.8v4.2h4.2"/>'
                  '<path d="M12 8.4v4.1l3 1.8"/>')

I["conquistas"] = ('<path d="M7.4 4.4h9.2v5.4c0 3.2-1.9 5.3-4.6 5.3s-4.6-2.1-4.6-5.3Z"/>'
                   '<path d="M7.4 6H4.6c0 3 1 4.6 3 5.3M16.6 6h2.8c0 3-1 4.6-3 5.3"/>'
                   '<path d="M12 15.1v2.7M8.6 20.6h6.8l-.9-2.8h-5Z"/>')

I["estatisticas"] = ('<path d="M4.6 19.4h14.8"/>'
                     '<path d="M7.4 19.4v-5.8M12 19.4V7.8M16.6 19.4v-8.2"/>'
                     '<path d="M6.2 10.8 11 6.8l3.2 2.4 3.6-3.4"/>')

I["documentos"] = ('<rect x="5.6" y="3.4" width="12.8" height="17.2" rx="2"/>'
                   '<path d="M9 8.2h6M9 11.6h6M9 15h3.6"/>')

I["equipe"] = ('<circle cx="12" cy="7.4" r="2.7"/>'
               '<circle cx="6" cy="9.4" r="2.1"/>'
               '<circle cx="18" cy="9.4" r="2.1"/>'
               '<path d="M7.6 19c.3-3 2-4.6 4.4-4.6s4.1 1.6 4.4 4.6"/>'
               '<path d="M2.6 17.2c.2-2.2 1.4-3.4 3.2-3.5M21.4 17.2c-.2-2.2-1.4-3.4-3.2-3.5"/>')

I["mensagens"] = ('<path d="M4.4 5.2h15.2v12.2H11.4l-4.4 3.4v-3.4H4.4Z"/>'
                  + dot(9, 11.3, 1.15) + dot(12, 11.3, 1.15) + dot(15, 11.3, 1.15))

ORDER = ["inicio", "perfil", "atletas", "equipe", "academia", "treinamentos",
         "estrategia", "prancheta", "partidas", "agenda", "avaliacoes", "cartas",
         "emblemas", "uniformes", "olheiros", "relatorios", "documentos",
         "estatisticas", "conquistas", "historico", "mensagens", "notificacoes",
         "pesquisa", "filtragem", "configuracoes"]

# -------------------------------------------------------------- exportação
def variants(name, body):
    lin = icon(body)
    open(os.path.join(OUT, f"{name}.svg"), "w").write(lin)
    escuro = lin.replace(PAL["inst"], PAL["papel"])
    open(os.path.join(OUT, f"{name}-claro.svg"), "w").write(escuro)
    duo = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">'
           f'<g fill="{PAL["acao"]}" opacity="0.16" stroke="none">{_fills(body)}</g>'
           f'<g fill="none" stroke="{PAL["inst"]}" stroke-width="{SW}" '
           f'stroke-linecap="round" stroke-linejoin="round">{body}</g></svg>')
    open(os.path.join(OUT, f"{name}-duotone.svg"), "w").write(duo)
    return lin


def _fills(body):
    """Duplica apenas os shapes fechados (rect/circle/path sem 'v'/'h' curtos) p/ duotone."""
    import re
    shapes = []
    for m in re.finditer(r'<(rect|circle)\b[^>]*/>', body):
        shapes.append(m.group(0))
    return "".join(shapes)


for name in ORDER:
    variants(name, I[name])

# sprite -----------------------------------------------------------------
symbols = []
for name in ORDER:
    symbols.append(f'<symbol id="ic-{name}" viewBox="0 0 24 24">{I[name]}</symbol>')
sprite = (f'<svg xmlns="http://www.w3.org/2000/svg" style="display:none">'
          f'{"".join(symbols)}</svg>')
open(os.path.join(SPR, "bairro-fc-icons.svg"), "w").write(sprite)

# uso exemplo
uso = ('<!-- Uso: <svg width="24" height="24"><use href="bairro-fc-icons.svg#ic-inicio"/></svg> -->\n'
       '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="48" height="48">'
       '<use href="#ic-pesquisa"/></svg>')
open(os.path.join(SPR, "exemplo-de-uso.svg"), "w").write(
    uso.replace('<use href="#ic-pesquisa"/>', f'<use href="#ic-pesquisa"/>')
   if False else
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="48" height="48">'
    f'{I["pesquisa"]}</svg>')

# ------------------------------------------------------------------ preview
prev, labels = [], []
for name in ORDER:
    prev.append(icon(I[name]))
    labels.append(name)
sheet(prev, 9, 72, 72, 22, PAL["papel"],
      os.path.join(BASE, "_previews", "icones-1.png"), labels)

prev2 = [icon(I[n]).replace(PAL["inst"], PAL["papel"]) for n in ORDER[:12]]
sheet(prev2, 6, 72, 72, 22, PAL["grafite"],
      os.path.join(BASE, "_previews", "icones-2.png"), ORDER[:12], label_color="#B8E36A")

print("ícones OK")
