# Site — Weliton Morais Advocacia

Site estático (Vite) do escritório do Dr. Weliton Morais, advogado previdenciarista, OAB/MA 29.012.

| Página | Arquivo | Endereço publicado |
| --- | --- | --- |
| Site institucional | `index.html` | https://site-weliton-morais.vercel.app/ |
| Anúncio Google Ads | `salario-maternidade/index.html` | https://site-weliton-morais.vercel.app/salario-maternidade/ |
| Política de privacidade | `politica-de-privacidade/index.html` | https://site-weliton-morais.vercel.app/politica-de-privacidade/ |

## Rodar no computador

```
npm install
npm run dev
```

## Publicar

Todo `git push` na branch `main` publica automaticamente na Vercel (projeto `site-weliton-morais`).
Outras branches ganham um endereço de prévia na Vercel (precisa estar logado para ver).

Antes de publicar, rode a verificação:

```
npm run check:vercel
```

O endereço do site em canonical, `sitemap.xml` e `robots.txt` vem sozinho da Vercel (`VERCEL_PROJECT_PRODUCTION_URL`).
Com domínio próprio, defina `VITE_SITE_URL=https://seudominio` nas variáveis do projeto na Vercel.

## Trocar a foto

1. Coloque a foto nova em `assets-src/foto-weliton-original.jpeg`.
2. Rode `npm run images` (gera AVIF, WebP e JPG em `public/img`).

## Trocar o ícone da aba

Edite `public/favicon.svg` e rode `npm run favicon` (gera `public/favicon.ico`).

## Blog

Cada texto é um arquivo em `conteudo/blog/`. O nome do arquivo vira o endereço
(`bpc-quem-tem-direito.md` → `/blog/bpc-quem-tem-direito/`; só letras minúsculas sem acento, números e hífen).

```
---
titulo: BPC/LOAS: quem tem direito
descricao: Até 160 caracteres, aparece no Google e na lista do blog.
data: 2026-12-10
rascunho: sim
---

Texto em Markdown: ## subtítulo, **negrito**, - listas, [link](endereço).
```

- `rascunho: sim` → aparece só nas prévias da Vercel (com faixa amarela e fora do Google) para aprovação.
- Depois do "pode publicar" do Dr. Weliton: trocar para `rascunho: não`, juntar ao `main` e enviar.
- Para ver rascunhos no computador: `BLOG_RASCUNHOS=1 npm run dev`.

## Textos aprovados

Os textos da página de anúncio ficam em `conteudo/textos-pagina-anuncio.md`. A verificação confere se cada frase está na página.

## Medição

- Google Tag Manager `GTM-T9MX6M7Z` e GA4 `G-SSX0GP9MGK` no institucional e no anúncio.
- Todo botão de WhatsApp envia o evento `clique_whatsapp` com `origem_pagina` e `local_botao`
  (`cabecalho`, `topo`, `meio`, `final`, `barra_fixa` no anúncio).
