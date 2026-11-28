# Site — Weliton Morais Advocacia

Site estático (Vite) do escritório do Dr. Weliton Morais, advogado previdenciarista, OAB/MA 29.012.

| Página | Arquivo | Endereço publicado |
| --- | --- | --- |
| Site institucional | `index.html` | https://weliton22-bit.github.io/site-weliton-morais/ |
| Anúncio Google Ads | `salario-maternidade/index.html` | https://weliton22-bit.github.io/site-weliton-morais/salario-maternidade/ |
| Política de privacidade | `politica-de-privacidade/index.html` | https://weliton22-bit.github.io/site-weliton-morais/politica-de-privacidade/ |

## Rodar no computador

```
npm install
npm run dev
```

## Publicar

Todo `git push` na branch `main` publica automaticamente no GitHub Pages (`.github/workflows/deploy.yml`).

## Trocar a foto

1. Coloque a foto nova em `assets-src/foto-weliton-original.jpeg`.
2. Rode `npm run images` (gera AVIF, WebP e JPG em `public/img`).

## Medição

- Google Tag Manager `GTM-T9MX6M7Z` e GA4 `G-SSX0GP9MGK` no institucional e no anúncio.
- Todo botão de WhatsApp envia o evento `clique_whatsapp` com `origem_pagina` e `local_botao`
  (`cabecalho`, `topo`, `meio`, `final`, `barra_fixa` no anúncio).
