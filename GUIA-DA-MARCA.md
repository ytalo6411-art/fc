# BAIRRO FC — Guia de Identidade Visual

**JOGUE • EVOLUA • CONQUISTE**

Guia de referência para qualquer produção visual da plataforma. Nenhum asset deve fugir destas regras. Arquivos-fonte: pastas numeradas `01` a `10`.

---

## 1. Paleta oficial

| Token | Hex | Uso |
|---|---|---|
| `verde-institucional` | `#0B3D2E` | Assinatura principal da marca. Símbolo, cabeçalhos, superfícies de destaque. |
| `verde-acao` | `#16A34A` | Ações primárias (botões, CTAs), estados positivos. |
| `verde-destaque` | `#22C55E` | Realce vivo: item ativo, foco, gráficos. Sempre em pequenas áreas. |
| `verde-claro` | `#B8E36A` | Acento raro: textos de destaque sobre escuro, detalhes elite. |
| `grafite` | `#151B18` | Fundo dominante das interfaces escuras. |
| `superficie-escura` | `#202924` | Cards, painéis e elevações sobre grafite. |
| `cinza` | `#9CA3A0` | Texto secundário, estados inativos, placeholders. |
| `papel-claro` | `#F4F5EF` | Tema claro, cartas de desenvolvimento, impressos. |
| `branco` | `#FFFFFF` | Texto sobre verde/grafite, traço do símbolo em negativo. |
| `ambar` | `#E6B04A` | Conquistas, goleiro, bola, avisos de atenção. Nunca como cor global. |
| `vermelho-alerta` | `#DC4545` | Exclusivo para erro, alerta e destrutivo. |

**Tons derivados permitidos** (documentados, não novos): `papel-sombra #E6E9E1`, `grafite-alto #2B352F`, `linha-clara #D8DCD3`. Acabamentos bronze/prata/ouro dos emblemas são tokens próprios dessa coleção.

**Proibições**: gradientes decorativos aleatórios, neon, glass/blur, partículas, dourado generalizado. A identidade sustenta-se sem efeitos.

## 2. Tipografia

- **Display/wordmark**: sempre usar os contornos vetoriais fornecidos (os SVGs de marca não dependem de fonte).
- **Interface**: `Archivo` ou `Barlow Semi Condensed` (fallback `Arial Narrow`, `Arial`).
- Números de uniforme e overall: condensados, peso 700–800.
- Caps com tracking `+1.5` a `+2` para etiquetas (VERIFICADO, POSIÇÃO, EMBLEMAS).

## 3. Marca

- **Símbolo**: escudo de silhueta clássica com **B em negativo** + bola âmbar. O B nunca recebe cor própria — é contraforma.
- **Versão monocromática**: bola vira furo (não troque por ponto branco/preto).
- Área de respeita: 25% da largura do símbolo em todos os lados.
- Largura mínima: símbolo 20px; lockup horizontal 120px; marca reduzida (símbolo + FC) 64px.
- `app-icon` (120×120, raio 27) e `favicon.svg`/`favicon.ico` prontos para produção.
- Fundos aplicados (padrões derivados): apenas com opacidade ≤ 0.35 e sem competir com conteúdo.

## 4. Ícones

- Grade 24×24, traço **1.8px**, `stroke-linecap/linejoin: round`, cor `verde-institucional` (linear), `papel-claro` (sobre escuro).
- Variantes: `-claro` (tema escuro), `-duotone` (preenchimento 16% `verde-acao`).
- Sprite: `02-interface/icones/sprite/bairro-fc-icons.svg` — usar `<use href="#ic-{nome}">`.
- Nunca misturar com ícones de outras famílias ou espessuras diferentes.

## 5. Componentes

Tokens: raio de canto **12px** (controles) e **16px** (cards/modais), altura padrão **46px** (42px em contexto denso), fonte 13.5–15px.

- Botão principal: `verde-acao` sólido, texto branco.
- Secundário: contorno `verde-acao`, texto `verde-acao`.
- Destrutivo: `vermelho-alerta` sólido.
- Campos: fundo branco, contorno `linha-clara`, ícone à esquerda quando buscável.
- Etiquetas de status: pílula com ponto colorido (sucesso/alerta/erro/info).
- Estados de ilustração: coleção 10 — usar sempre a ilustração correspondente ao estado real.

## 6. Emblemas

- Estrutura única: escudo derivado da marca + pictograma + faixa com **estrelas de hierarquia** (1 bronze, 2 prata, 3 ouro, 4 elite).
- A hierarquia muda apenas o acabamento; o pictograma nunca muda de desenho entre níveis.
- Emblemas só são exibidos quando a conquista está registrada na plataforma (critérios auditáveis). Nunca usar como decoração.
- Pictograma novo? Reutilizar espessura de traço 3.1 (em 24px de grade, escala 1.4167) e o vocabulário visual da coleção.

## 7. Cartas

- 420×560. Zonas fixas: overall+posição (canto sup. esq.), escudo da equipe (dir.), arte (pictograma de posição), selo de validação, idade/categoria, nome, 6 atributos com micro-barras, até 3 emblemas, assinatura BAIRRO FC.
- Cores de posição: GOL âmbar · DEF `#8FA9A0` · MEI verde-claro · ATA verde-destaque (barra lateral + rótulo).
- Variantes: clássica (grafite), destaque (moldura âmbar), especial (verde institucional profundo), desenvolvimento (papel claro — categoria de base).
- Validação: VERIFICADO (verde) · VALIDAÇÃO 1/2 (âmbar) · NÃO VALIDADO (cinza). A carta nunca afirma algo não registrado.
- Cartas de treinador seguem a mesma anatomia com especialidade, formação tática, categorias e competências.

## 8. Prancheta

- Geometria oficial 105×68m (arco da área a 9,15m do pênalti, etc.). Recortes: completo, meio, terços, finalização, reduzido.
- Temas: verde institucional (uso em tela) e grafite (uso em impresso/projetor).
- Linguagem das setas (fixa em todo o produto): **passe** branco contínuo · **deslocamento** verde-claro tracejado · **condução** âmbar curva · **pressão** vermelho com chevrons · **posicionamento** pontilhado.
- Marcadores com versão clara/escura; número do jogador é editável (regerar com `m_jogador(num)`).

## 9. Uniformes

- Peças fotografadas (estúdio, ghost mannequin, fundo papel). Áreas reservadas: escudo (peito esq.), número (costas), nome (acima do número), patrocinadores (centro frontal e mangas — sempre em branco/negativo).
- Sem marcas comerciais, sem escudos reais, sem patrocinadores fictícios apresentados como oficiais.
- Arquivos: `07-uniformes/*.png` (alta) e `*-web.webp` (compactado).

## 10. Fotografia

- Editorial esportivo: luz natural/de estádio, anatomia realista, diversidade, sem rostos deformados.
- **Fotos de demonstração não são atletas reais da plataforma** — identificar como exemplo sempre que exibidas.
- Pendência registrada: `09-fotografia/treino-coletivo.jpg` contém micro-marcas de logotipo geradas na roupa — regerar com restrição "zero branding" (a cota de imagem do turno esgotou) ou tratar em pós-edição antes de uso público.

## 11. Consistência (checklist antes de aprovar um asset)

1. Pertence ao BAIRRO FC? 2. Combina com as coleções anteriores? 3. É profissional? 4. Funciona na interface real? 5. Legível em tamanho pequeno? 6. Acabamento cuidadoso? 7. Sem sinais de imagem genérica de IA? 8. Reutilizável sem perda? 9. Respeita a paleta? 10. Tem finalidade clara?

Qualquer "não" → refinar antes de publicar.
