# BAIRRO FC — Plataforma + Biblioteca de Assets Oficiais

**BAIRRO FC — JOGUE • EVOLUA • CONQUISTE.** Ecossistema digital de futebol: gestão, desenvolvimento, avaliação e conexão (app web/PWA).

Este repositório contém **(a)** a aplicação completa em `src/` e **(b)** a biblioteca de assets oficiais nas pastas `01-…10-`. Identidade visual: **[`GUIA-DA-MARCA.md`](GUIA-DA-MARCA.md)** — paleta, tipografia, regras e checklist de consistência.

## Aplicação

**Stack:** React 18 · TypeScript · Vite · Tailwind CSS 4 · Supabase (Postgres + Auth + Storage + RLS) · PWA · Vercel.

```bash
npm install
cp .env.example .env   # preencha VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY
npm run dev            # http://localhost:5173
npm run build          # typecheck + bundle (code-split por rota)
```

**Scripts:** `npm run typecheck` · `npm run test:smoke` (rotas públicas/privadas em jsdom) · `npm run test:smoke:flows` (cadastro → onboarding → dashboard → agenda → autoavaliação → prancheta → biblioteca, com persistência verificada).

**Módulos principais (`src/`):**

| Pasta | Conteúdo |
|---|---|
| `lib/` | tipos das 33 tabelas, constantes esportivas, cálculo transparente de overall, cliente Supabase, camada de dados com fallback local rotulado, autenticação |
| `components/` | UI reutilizável (tema escuro/claro), gráficos SVG, shell com navegação por papel, carta de atleta, prancheta tática, configurador de uniforme |
| `pages/` | Landing/Sobre, auth completa, onboarding, dashboards por papel, atletas, academias, profissionais, treinamentos, estratégia, prancheta, biblioteca, partidas, agenda, avaliações, cartas, emblemas, uniformes, olheiros, responsáveis, relatórios, notificações, administração, configurações |

**Arquitetura de segurança:** RLS em todas as tabelas; administrador inicial via tabela `admin_bootstrap` (sem políticas — ver [`docs/ADMIN.md`](docs/ADMIN.md)); notificações cruzadas via função `security definer`; nenhuma credencial privada no frontend; sem dados fictícios apresentados como reais (modos demonstrativos são rotulados na interface).

**Deploy:** Vercel (build `npm run build`, output `dist`) + checklist de `site_url`/redirects do Supabase em [`docs/ADMIN.md`](docs/ADMIN.md).

## Estrutura de assets

| Pasta | Conteúdo | Formatos |
|---|---|---|
| `01-marca/` | Símbolo (escudo + B em negativo + bola âmbar), lockups horizontal/vertical, monocromáticos claro/escuro, app icon, favicon, marca reduzida, padrões gráficos | SVG + PNG (1024→16px) + `.ico` |
| `02-interface/` | 25 ícones (linear/claro/duotone + sprite SVG) · componentes: botões, campos, chips, modal, navegação, abas, progresso, estados | SVG |
| `03-emblemas/` | 12 emblemas de atleta + 9 de treinador · hierarquia bronze/prata/ouro/elite por acabamento | SVG |
| `04-cartas-atletas/` | 8 cartas (clássica, destaque, especial, goleiro, defensor, meio, atacante, desenvolvimento) + verso modelo | SVG |
| `05-cartas-treinadores/` | 3 cartas (estrategista, formador, goleiros) | SVG |
| `06-prancheta/` | 6 recortes de campo × 2 temas (geometria 105×68m) · 11 marcadores · 5 setas · folha de exercício RONDO 5×2 | SVG |
| `07-uniformes/` | Titular, reserva, alternativo, treinamento, goleiro, jaqueta de comissão (frente + costas) | PNG alta + WEBP |
| `08-fundos/` | Texturas (tecido, campo, arquibancada), padrões de escudo, fundos institucionais, fundos de carta/emblema, molduras de foto, elementos de conquista | SVG + PNG |
| `09-fotografia/` | Editorial esportivo: treino, análise técnica, retrato, partida noturna | JPG + WEBP |
| `10-estados/` | Ilustrações: vazio, carregamento, erro, sucesso, sem conexão, permissão | SVG |
| `scripts/` | Geradores Python paramétricos (cores editáveis em um só lugar: `scripts/_common.py`) | Python |
| `_previews/` | Folhas de controle visual de cada coleção | PNG |

## Pendências registradas

- `09-fotografia/treino-coletivo.jpg`: contém micro-marcas de logotipo na roupa dos atletas — regerar com restrição rígida de branding (cota de imagens do turno esgotou) ou tratar em pós-edição antes de uso público.
- Uniformes/fotografia são raster: para estampar o escudo oficial sobre as peças, compor o `01-marca/simbolo.svg` por cima (área do peito esquerdo).
- Ícones do app em PNG (se a plataforma não consumir sprite SVG): rodar `cairosvg` sobre `02-interface/icones/svg/` nos tamanhos necessários.

## Como regerar/editar

```bash
cd scripts
python3 marca.py       # coleção 01 + PNGs
python3 icones.py      # coleção 02 (ícones + sprite)
python3 componentes.py # folhas de componentes
python3 emblemas.py    # coleção 03
python3 cartas.py      # coleções 04 e 05
python3 prancheta.py   # coleção 06
python3 fundos.py      # coleção 08
python3 estados.py     # coleção 10
```

Toda a paleta está centralizada em `scripts/_common.py` — trocar um hex lá regenera o ecossistema com a mesma linguagem.
