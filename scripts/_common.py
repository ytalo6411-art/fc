"""Utilitários comuns para geração de assets BAIRRO FC."""
import os
import cairosvg

PAL = {
    "inst": "#0B3D2E", "acao": "#16A34A", "destaque": "#22C55E", "claro": "#B8E36A",
    "grafite": "#151B18", "superficie": "#202924", "cinza": "#9CA3A0",
    "papel": "#F4F5EF", "branco": "#FFFFFF", "ambar": "#E6B04A", "alerta": "#DC4545",
    # tons derivados (documentados no guia): sombras/tintas dos neutros da paleta
    "papel_sombra": "#E6E9E1", "grafite_alto": "#2B352F", "linha_clara": "#D8DCD3",
}

BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")

FONT = "Archivo, 'Barlow Semi Condensed', 'Arial Narrow', Arial, sans-serif"
PAL["FONT"] = FONT

FONT = "Archivo, 'Barlow Semi Condensed', 'Arial Narrow', Arial, sans-serif"


def raster(svg_str, out, w=None, h=None):
    os.makedirs(os.path.dirname(out), exist_ok=True)
    cairosvg.svg2png(bytestring=svg_str.encode("utf-8"), write_to=out,
                     output_width=w, output_height=h, background_color=None)


def raster_bg(svg_str, out, w, h, bg):
    cairosvg.svg2png(bytestring=svg_str.encode("utf-8"), write_to=out,
                     output_width=w, output_height=h, background_color=bg)


def sheet(items, cols, cw, ch, pad, bg, out, labels=None, label_color="#9CA3A0"):
    """Compõe uma folha de pré-visualização. items = lista de strings svg (com viewBox)."""
    rows = (len(items) + cols - 1) // cols
    W = cols * (cw + pad) + pad
    H = rows * (ch + pad + 26) + pad
    parts = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}">',
             f'<rect width="{W}" height="{H}" fill="{bg}"/>']
    for i, s in enumerate(items):
        r, c = divmod(i, cols)
        x = pad + c * (cw + pad)
        y = pad + r * (ch + pad + 26)
        # extrai o viewBox do item para preservar proporção dentro da célula
        import re
        m = re.search(r'viewBox="([\d\.\s\-]+)"', s)
        vb = m.group(1) if m else "0 0 100 100"
        parts.append(f'<svg x="{x}" y="{y}" width="{cw}" height="{ch}" viewBox="{vb}" '
                     f'preserveAspectRatio="xMidYMid meet">{_inner(s)}</svg>')
        if labels:
            parts.append(f'<text x="{x + cw / 2}" y="{y + ch + 18}" font-family="Arial" '
                         f'font-size="13" fill="{label_color}" text-anchor="middle">{labels[i]}</text>')
    parts.append("</svg>")
    raster("".join(parts), out)
    return out


def _inner(svg_str):
    """Retorna o conteúdo interno de uma string svg (remove a tag raiz)."""
    a = svg_str.find(">")
    b = svg_str.rfind("</svg>")
    return svg_str[a + 1:b]
