"""Exporta PNGs (alta resolução e versões compactas) dos assets de marca."""
import os
import sys
sys.path.insert(0, os.path.dirname(__file__))
from _common import BASE, raster, raster_bg
import cairosvg
from PIL import Image

OUT = os.path.join(BASE, "01-marca", "svg")
PNG = os.path.join(BASE, "01-marca", "png")


def export():
    def r(name, sizes, bg=None):
        src = open(os.path.join(OUT, name)).read()
        for s in sizes:
            out = os.path.join(PNG, name.replace(".svg", "") + f"-{s}.png")
            if bg:
                raster_bg(src, out, s, None, bg)
            else:
                raster(src, out, s, None)

    r("app-icon.svg", [1024, 512, 256, 192, 180, 120, 64, 48, 32, 16])
    r("app-icon-claro.svg", [1024, 512])
    r("simbolo.svg", [1024, 512, 256, 128, 64, 32])
    r("simbolo-mono-claro.svg", [512])
    r("simbolo-mono-escuro.svg", [512])
    for n in ["logo-horizontal.svg", "logo-mono-claro.svg", "logo-mono-escuro.svg"]:
        r(n, [1600, 800, 400])
    for n in ["logo-vertical.svg", "logo-vertical-mono-claro.svg", "logo-vertical-mono-escuro.svg"]:
        r(n, [960, 480])

    # favicon .ico com 16/32/48
    imgs = []
    for s in (16, 32, 48):
        src = open(os.path.join(OUT, "app-icon.svg")).read()
        tmp = os.path.join(PNG, f"app-icon-{s}.png")
        cairosvg.svg2png(bytestring=src.encode(), write_to=tmp,
                         output_width=s, output_height=s)
        imgs.append(Image.open(tmp))
    imgs[0].save(os.path.join(PNG, "favicon.ico"), format="ICO",
                 sizes=[(16, 16), (32, 32), (48, 48)])

    # prévias com fundo (para inspeção e uso em apresentação)
    raster_bg(open(os.path.join(OUT, "logo-horizontal.svg")).read(),
              os.path.join(PNG, "logo-horizontal-fundo-claro-1200.png"), 1200, None, "#F4F5EF")
    raster_bg(open(os.path.join(OUT, "logo-mono-claro.svg")).read(),
              os.path.join(PNG, "logo-mono-claro-fundo-escuro-1200.png"), 1200, None, "#151B18")
    print("raster OK:", len(os.listdir(PNG)), "arquivos em 01-marca/png")
