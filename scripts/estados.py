#!/usr/bin/env python3
"""COLEÇÃO 10 — Ilustrações de estados BAIRRO FC.

Ilustrações flat 240×180 para estados de interface: vazio, carregamento,
erro, sucesso, sem conexão, permissão pendente. Mesma paleta e traço.
"""
import os
import sys
sys.path.insert(0, os.path.dirname(__file__))
from _common import PAL, BASE, sheet

OUT = os.path.join(BASE, "10-estados", "svg")
os.makedirs(OUT, exist_ok=True)

W, H = 240, 180
INK = "#3D4A42"


def save(name, body):
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">{body}</svg>'
    open(os.path.join(OUT, name), "w").write(svg)
    return svg


def ground(x0=70, x1=170, y=150):
    return f'<line x1="{x0}" y1="{y}" x2="{x1}" y2="{y}" stroke="{PAL["grafite_alto"]}" stroke-width="5" stroke-linecap="round" opacity="0.35"/>'


# vazio: prancheta com lista vazia + bola apoiada
vazio = f'''
<rect x="82" y="28" width="76" height="104" rx="10" fill="{PAL['papel']}" stroke="{INK}" stroke-width="3.5"/>
<rect x="100" y="18" width="40" height="22" rx="8" fill="{INK}"/>
<line x1="96" y1="56" x2="144" y2="56" stroke="{PAL['cinza']}" stroke-width="4" stroke-linecap="round" opacity="0.5"/>
<line x1="96" y1="72" x2="132" y2="72" stroke="{PAL['cinza']}" stroke-width="4" stroke-linecap="round" opacity="0.35"/>
<line x1="96" y1="88" x2="126" y2="88" stroke="{PAL['cinza']}" stroke-width="4" stroke-linecap="round" opacity="0.25"/>
<circle cx="176" cy="136" r="14" fill="{PAL['ambar']}" stroke="{INK}" stroke-width="3"/>
<circle cx="176" cy="136" r="3.5" fill="{INK}"/>
{ground(60, 200)}'''
save("estado-vazio.svg", vazio)

# carregamento: bola com arco de progresso
carreg = f'''
<circle cx="120" cy="92" r="34" fill="{PAL['inst']}"/>
<circle cx="120" cy="92" r="34" fill="none" stroke="{PAL['grafite_alto']}" stroke-width="7"/>
<path d="M120 58 A34 34 0 0 1 149.4 109" fill="none" stroke="{PAL['destaque']}" stroke-width="7" stroke-linecap="round"/>
<path d="M120 74 a18 18 0 0 1 15.6 27 M120 110 a18 18 0 0 1 -15.6 -27" fill="none" stroke="{PAL['claro']}" stroke-width="3" stroke-linecap="round" opacity="0.85"/>
<circle cx="120" cy="92" r="5" fill="{PAL['claro']}"/>
{ground(78, 162, 148)}'''
save("estado-carregamento.svg", carreg)

# erro: bola fora (rede + bandeirinha)
erro = f'''
<path d="M96 148 V76 L148 44 V148" fill="none" stroke="{PAL['alerta']}" stroke-width="4" stroke-linejoin="round"/>
<path d="M104 148 V84 L140 62 V148 M112 148 V92 M120 148 V88 M128 148 V80 M136 148 V72" stroke="{PAL['alerta']}" stroke-width="2" opacity="0.5"/>
<circle cx="182" cy="128" r="15" fill="{PAL['ambar']}" stroke="{INK}" stroke-width="3"/>
<circle cx="182" cy="128" r="3.5" fill="{INK}"/>
<path d="M96 76 L64 60" stroke="{PAL['alerta']}" stroke-width="4" stroke-linecap="round"/>
<path d="M64 60 V44" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>
<path d="M64 44 h22 l-6 7 6 7 h-22 Z" fill="{PAL['alerta']}"/>
{ground(48, 196)}'''
save("estado-erro.svg", erro)

# sucesso: braçadeira levantada / troféu com bola
sucesso = f'''
<path d="M96 60 h48 l-6 30 a18 18 0 0 1 -36 0 Z" fill="{PAL['acao']}"/>
<path d="M96 66 h-14 a14 14 0 0 0 14 18 M144 66 h14 a14 14 0 0 1 -14 18" fill="none" stroke="{PAL['acao']}" stroke-width="4"/>
<rect x="112" y="106" width="16" height="14" fill="{PAL['acao']}"/>
<rect x="102" y="120" width="36" height="10" rx="3" fill="{INK}"/>
<circle cx="120" cy="42" r="13" fill="{PAL['ambar']}" stroke="{INK}" stroke-width="3"/>
<circle cx="120" cy="42" r="3.2" fill="{INK}"/>
{ground(78, 162)}'''
save("estado-sucesso.svg", sucesso)

# sem conexão: bola com linha cortada
semcon = f'''
<circle cx="120" cy="86" r="30" fill="{PAL['superficie']}" stroke="{PAL['cinza']}" stroke-width="4"/>
<path d="M108 76 a17 17 0 0 1 24 0 M104 86 h32 M110 98 a17 17 0 0 0 20 0" fill="none" stroke="{PAL['cinza']}" stroke-width="3" opacity="0.8"/>
<line x1="66" y1="130" x2="174" y2="46" stroke="{PAL['alerta']}" stroke-width="6" stroke-linecap="round"/>
{ground(80, 160)}'''
save("estado-sem-conexao.svg", semcon)

# permissão: escudo com cadeado
perm = f'''
<path d="M120 26 L164 42 v38 c0 28 -18 46 -44 58 -26 -12 -44 -30 -44 -58 V42 Z" fill="{PAL['inst']}" stroke="{INK}" stroke-width="3"/>
<rect x="104" y="78" width="32" height="26" rx="6" fill="{PAL['ambar']}" stroke="{INK}" stroke-width="3"/>
<path d="M110 78 v-8 a10 10 0 0 1 20 0 v8" fill="none" stroke="{INK}" stroke-width="3.5"/>
<circle cx="120" cy="90" r="3.5" fill="{INK}"/>
{ground(84, 156)}'''
save("estado-permissao.svg", perm)

# _____________________________________________________ preview
prev, labels = [], []
for n in ["estado-vazio", "estado-carregamento", "estado-erro", "estado-sucesso",
          "estado-sem-conexao", "estado-permissao"]:
    prev.append(open(os.path.join(OUT, n + ".svg")).read())
    labels.append(n.replace("estado-", ""))
sheet(prev, 3, 220, 200, 22, PAL["papel"], os.path.join(BASE, "_previews", "estados.png"), labels)
print("estados OK")
