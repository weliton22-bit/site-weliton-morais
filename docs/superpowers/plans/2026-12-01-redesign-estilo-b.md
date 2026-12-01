# Redesign estilo B "Linha do tempo" — Plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refazer o visual da página de anúncio, do institucional, da privacidade e do 404 no estilo B, sem mudar textos aprovados, medição nem publicação.

**Architecture:** Site estático Vite com 4 entradas HTML. O anúncio, a privacidade e o 404 usam `src/landing.css` (CSS escrito à mão, embutido no HTML no build). O institucional usa Tailwind 4 com tokens em `src/index.css`. Um script de verificação (`scripts/check-site.mjs`) lê o `dist/` depois do build e funciona como o teste do projeto.

**Tech Stack:** Vite 8, Tailwind 4, Node 22, @fontsource/young-serif, @fontsource/figtree.

**Spec:** `docs/superpowers/specs/2026-12-01-redesign-estilo-b-design.md`

## Global Constraints

- Textos do anúncio = `conteudo/textos-pagina-anuncio.md`, palavra por palavra.
- WhatsApp `5598991496231`; mensagem do anúncio: "Olá, Dr. Weliton. Vi a página sobre salário-maternidade e quero analisar o meu caso."
- GTM `GTM-T9MX6M7Z` em todas as páginas; evento `clique_whatsapp` com `origem_pagina` e `local_botao`; no anúncio os locais são `cabecalho`, `topo`, `meio`, `final`, `barra_fixa`.
- Nenhuma promessa de prazo de resposta ("10 minutos", "em minutos", "resposta imediata").
- Institucional: atendimento online em todo o Brasil. Anúncio: Maranhão e Piauí.
- Cores: ameixa `#4A2545`; fundo anúncio `#FBF3F1`; fundo neutro `#F7F6F4`; superfície `#FFFFFF`; sálvia `#6E8B74`; texto `#2A1E28`; suave anúncio `#6B5A66`; suave neutro `#5F5A5E`; whatsapp `#1A7F4B`.
- Fontes: Young Serif 400 (títulos), Figtree 400/600/700 (texto), só woff2 latin em `public/fonts/`. Nada de Google Fonts em produção.
- Build de produção: `BASE_PATH=/site-weliton-morais/`.
- Sem animações de entrada; foco visível; `prefers-reduced-motion` respeitado.

## Review Focus

- Celular de 320 px: nada estoura para o lado (títulos longos como "Salário-maternidade" quebram sem rolagem horizontal).
- Barra fixa do WhatsApp e aviso de cookies não podem se sobrepor nem cobrir o último botão.
- Build com `BASE_PATH`: imagens, fontes e links internos funcionam em `/site-weliton-morais/`.
- 4G lento: a foto do topo não pode ser `loading="lazy"` e as fontes do título são pré-carregadas.
- Navegação só por teclado: todo botão e `summary` mostra o foco.

Cada item acima tem verificação na Tarefa 1 (script) ou na Tarefa 6 (navegador).

---

### Task 1: Script de verificação + fontes novas

**Files:**
- Create: `scripts/check-site.mjs`
- Modify: `package.json` (scripts `check`, devDependencies)
- Create: `public/fonts/young-serif-latin-400-normal.woff2`, `public/fonts/figtree-latin-{400,600,700}-normal.woff2`

**Interfaces:**
- Produces: `npm run check` = `BASE_PATH=/site-weliton-morais/ vite build && node scripts/check-site.mjs` (usar `cross-env` não é necessário: o script define `process.env.BASE_PATH` e chama o build via `child_process`, para funcionar no Windows). Sai com código 1 e lista de falhas.

- [ ] **Step 1: Escrever `scripts/check-site.mjs`** com estas verificações (regex sobre o HTML de `dist/`, sem dependências):
  - páginas: `dist/index.html`, `dist/salario-maternidade/index.html`, `dist/politica-de-privacidade/index.html`, `dist/404.html`
  - cada página: exatamente 1 `<h1`; contém `GTM-T9MX6M7Z`; todo `<img` tem `alt=`; não contém `fonts.googleapis`, `Fraunces`, `'Inter'`, `10 minutos`; contém `Young Serif`
  - anúncio: contém cada `data-local` (`cabecalho`, `topo`, `meio`, `final`, `barra_fixa`); contém cada frase da lista `TEXTOS_ANUNCIO` (array no script com os títulos, parágrafos, itens de lista, perguntas e respostas do arquivo de textos, copiados literalmente); contém `class="linha-tempo"`; não contém `todo o Brasil`; LD+JSON faz `JSON.parse` sem erro e `areaServed` tem Maranhão e Piauí; `<title>` ≤ 70 caracteres
  - institucional: contém `todo o Brasil`; LD+JSON válido com `areaServed` `{"@type":"Country","name":"Brasil"}`; `<meta name="description"` entre 120 e 160 caracteres
  - `dist/sitemap.xml` e `dist/robots.txt` existem; robots contém `Sitemap:`
  - nenhum `src="/img`, `href="/fonts` ou `url(/fonts` sem o prefixo `/site-weliton-morais/` no dist
  - a imagem com `fetchpriority="high"` não tem `loading="lazy"`
- [ ] **Step 2: Rodar `npm run check`** — esperado: FALHA (fontes antigas, sem sitemap, sem linha do tempo).
- [ ] **Step 3: Instalar fontes** `npm i -D @fontsource/young-serif @fontsource/figtree` e copiar os 4 woff2 latin para `public/fonts/` com os nomes acima.
- [ ] **Step 4: Commit** `scripts/check-site.mjs package.json package-lock.json public/fonts` — "Verificacao do site e fontes Young Serif e Figtree".

### Task 2: Página de anúncio no estilo B

**Files:**
- Modify: `src/landing.css` (reescrever)
- Modify: `salario-maternidade/index.html` (só estrutura/classes; textos intactos)

**Interfaces:**
- Produces: em `landing.css`, variáveis `--ameixa --fundo --superficie --salvia --texto --suave --zap` e classe de corpo `.neutro` que troca `--fundo: #F7F6F4` e `--suave: #5F5A5E` (usada na Tarefa 3). Componentes: `.btn` (pílula verde), `.linha-tempo`, `.arco` (foto em arco), `.lista` com marca sálvia, `.faq details`, `.barra`, `.cookies`.

- [ ] **Step 1:** `@font-face` de Young Serif 400 e Figtree 400/600/700 (`font-display: swap`); preload no HTML de `young-serif-latin-400-normal.woff2` e `figtree-latin-400-normal.woff2`; `theme-color` `#4A2545`.
- [ ] **Step 2:** Topo: cabeçalho com avatar redondo 38 px + nome + "Advogado previdenciarista, OAB/MA 29.012" e botão do WhatsApp (`cabecalho`). Depois do subtítulo, bloco `.linha-tempo` com o texto "Você tem até 5 anos depois do parto para pedir" e as pontas "Nascimento do bebê" / "5 anos" (frase derivada da FAQ aprovada "até 5 anos após a data do parto"; é rótulo visual, não texto novo de argumento). No computador: 2 colunas, texto à esquerda e foto `.arco` à direita (raio 50% em cima, 18 px embaixo, borda branca 6 px). No celular a foto em arco vem depois do aviso.
- [ ] **Step 3:** Seções seguintes com o mesmo conteúdo: faixa de confiança em blocos brancos arredondados; "Como funciona" com os 3 passos ligados por uma linha sálvia vertical (é uma sequência real); "Quem vai cuidar do seu caso" com a foto em arco; FAQ em `details` com `summary` focável; chamada final com fundo ameixa e botão verde.
- [ ] **Step 4:** `npm run check` — os itens do anúncio passam (os do institucional ainda falham).
- [ ] **Step 5:** Commit — "Pagina de anuncio no estilo Linha do tempo".

### Task 3: Privacidade e 404

**Files:**
- Modify: `politica-de-privacidade/index.html`, `404.html`

- [ ] **Step 1:** Adicionar `class="neutro"` no `<body>`; usar os componentes da Tarefa 2; garantir 1 `<h1>` e o GTM em cada.
- [ ] **Step 2:** `npm run check` — itens dessas páginas passam.
- [ ] **Step 3:** Commit — "Privacidade e 404 no novo visual".

### Task 4: Institucional — tokens, cabeçalho, início e seções da home

**Files:**
- Modify: `src/index.css` (tokens `@theme` novos, `@font-face` novos; remover Fraunces/Inter)
- Modify: `index.html` linhas 1–1208 (head, header, `#home`, `#situacoes`, `#beneficios`, `#como-funciona`, `#diferenciais`, `#sobre`, `#duvidas`)

**Interfaces:**
- Produces: tokens Tailwind `--color-ameixa`, `--color-fundo` (`#F7F6F4`), `--color-salvia`, `--color-texto`, `--color-suave` (`#5F5A5E`), `--color-zap` (`#1A7F4B`), `--font-serif` = Young Serif, `--font-sans` = Figtree. Manter todos os `id` existentes (o JavaScript da linha 1586 em diante depende deles).

- [ ] **Step 1:** Trocar os tokens e substituir as classes antigas (`emeraldDeep`, `goldMatte`, `navyDeep`, `canvas`, `hero-luxury-bg` etc.) pelas novas em cada seção. Fundo branco-gelo, títulos ameixa em Young Serif, foto em arco no topo, botões em pílula verde.
- [ ] **Step 2:** `#como-funciona` vira a linha do tempo vertical das etapas (mesmo desenho do anúncio). Não usar numeração decorativa em outras seções.
- [ ] **Step 3:** Textos: manter "Atendimento 100% digital em todo o Brasil"; garantir que nenhuma frase prometa prazo de resposta (frase de atendimento = "sua mensagem é respondida pessoalmente, o quanto antes").
- [ ] **Step 4:** `npm run dev` e abrir `/` no navegador do app — conferir celular e computador.
- [ ] **Step 5:** Commit — "Institucional: identidade nova nas secoes da home".

### Task 5: Institucional — telas de benefício, agradecimento, rodapé e SEO

**Files:**
- Modify: `index.html` linhas 1209–fim (`#view-benefit`, `#view-thank-you`, footer, modal de privacidade, barra do celular, botão flutuante, textos no JavaScript)
- Create: `public/sitemap.xml` (as 3 URLs públicas com `https://weliton22-bit.github.io/site-weliton-morais/`), `public/robots.txt` (`Allow: /` + `Sitemap:`)
- Modify: LD+JSON do institucional (`areaServed` Brasil) e do anúncio (Maranhão e Piauí, já existe — conferir)

- [ ] **Step 1:** Restilizar as telas de benefício e agradecimento com os mesmos componentes; rodapé ameixa com texto claro.
- [ ] **Step 2:** SEO: descrição do institucional com 120–160 caracteres; `og`/`twitter` iguais ao `<title>`/descrição; um único `<h1>` por tela visível.
- [ ] **Step 3:** `npm run check` — tudo passa.
- [ ] **Step 4:** Commit — "Institucional: telas de beneficio, rodape e SEO tecnico".

### Task 6: Verificação no navegador

- [ ] **Step 1:** `npm run build` com `BASE_PATH=/site-weliton-morais/` e abrir a configuração `site-preview` do `.claude/launch.json`.
- [ ] **Step 2:** Nas 4 páginas, em 320 px, 375 px e 1366 px: sem rolagem horizontal (`document.documentElement.scrollWidth <= innerWidth`), barra fixa e cookies sem sobreposição, foco visível com Tab, fotos e fontes carregando.
- [ ] **Step 3:** Clicar num botão do WhatsApp e conferir `dataLayer` com `clique_whatsapp` e o `local_botao` certo.
- [ ] **Step 4:** Tirar prints para `previa/` e apresentar ao cliente. Atualizar a seção de identidade do `README.md` se mencionar cores/fontes. Commit.
