# Redesign do site — estilo B "Linha do tempo"

Data: 01/12/2026 · Branch: `redesign/estilo-linha-do-tempo`

## Intenção

Refazer do zero o visual do site do Dr. Weliton Morais (advogado previdenciarista, OAB/MA 29.012),
com aparência mais profissional, mantendo o que já funciona: publicação automática, medição e
velocidade no 4G. A página de anúncio (Google Ads, salário-maternidade) é a que gera contatos; o
institucional sustenta a confiança de quem pesquisa o nome do advogado.

## Objetivos

- Página de anúncio `salario-maternidade/index.html` no estilo B, com os textos aprovados de
  `conteudo/textos-pagina-anuncio.md` **sem alterar uma palavra**, e a foto do advogado.
- Site institucional `index.html` refeito no estilo B em tom neutro, com o mesmo conteúdo e as
  mesmas seções de hoje (início, situações, 6 benefícios com tela de requisitos, como funciona,
  diferenciais, sobre, dúvidas, privacidade).
- Política de privacidade e 404 com o novo visual.
- SEO: título e descrição por página, um H1 por página, dados estruturados (LegalService,
  FAQPage, Person), alt nas imagens, canonical, sitemap.xml e robots.txt.
- Conversão: botão do WhatsApp visível na primeira tela e fixo no rodapé no celular.

## Fora do escopo

- Textos novos para o anúncio (já aprovados).
- Novas páginas de benefício separadas (BPC, aposentadoria etc.) — ideia para depois.
- Domínio próprio.

## Não pode acontecer (anti-objetivos)

- Promessa de resultado ou de prazo de resposta (regras de publicidade da OAB).
- Página mais lenta que a atual no celular.
- Perder a medição: GTM `GTM-T9MX6M7Z`, GA4 `G-SSX0GP9MGK`, evento `clique_whatsapp` com
  `origem_pagina` e `local_botao` (`cabecalho`, `topo`, `meio`, `final`, `barra_fixa`).
- Visual com cara de "site só para mães" no institucional.

## Restrições

- Base atual: Vite 8 + Tailwind 4, site estático, GitHub Pages com `BASE_PATH=/site-weliton-morais/`.
- Fontes auto-hospedadas em `public/fonts` (nada de Google Fonts em produção).
- Fotos já otimizadas em `public/img` (AVIF/WebP/JPG).
- WhatsApp 5598991496231, mensagem pré-preenchida do arquivo de textos.

## Caminhos considerados

1. **Manter Vite + Tailwind e reescrever o HTML/CSS das páginas (escolhido).** Aproveita
   publicação, medição e otimização de imagens; zero risco de quebrar o deploy.
2. Migrar para um framework (Astro/Next): nada no site precisa disso; só acrescenta risco.
3. HTML puro sem build: perderia a otimização e o CSS embutido no anúncio.

## Decisões do cliente

- Estilo **B — Linha do tempo** (proposta em `previa/propostas-estilo.html`).
- Institucional em **tom neutro** da mesma família; o rosado fica só no anúncio.
- Institucional: sai "respondemos em até 10 minutos" (e qualquer outra promessa de prazo de
  resposta); entra "respondo pessoalmente, o quanto antes".
- Institucional **continua atendendo todo o Brasil** (online). "Maranhão e Piauí" fica só na
  página de anúncio, que é focada nesses estados. Dados estruturados do institucional:
  `areaServed` = Brasil; do anúncio: Maranhão e Piauí.
- Fontes novas baixadas pelo npm (@fontsource) e auto-hospedadas. *(Aprovado pelo cliente.)*

## Sistema visual

| Token | Anúncio | Institucional | Uso |
|---|---|---|---|
| ameixa | #4A2545 | #4A2545 | títulos, marca |
| fundo | #FBF3F1 (rosado) | #F7F6F4 (branco-gelo) | fundo da página |
| superfície | #FFFFFF | #FFFFFF | blocos |
| sálvia | #6E8B74 | #6E8B74 | marcas de checagem, linha do tempo |
| texto | #2A1E28 | #2A1E28 | corpo |
| texto suave | #6B5A66 | #5F5A5E | avisos, legendas |
| whatsapp | #1A7F4B | #1A7F4B | todos os botões de contato |

- Tipografia: **Young Serif** (títulos) + **Figtree** 400/600/700 (texto), auto-hospedadas.
- Foto em formato de arco (topo arredondado) com borda branca.
- Elemento marcante: a **linha do tempo**. No anúncio, a barra "até 5 anos depois do parto".
  No institucional, a mesma linguagem visual no "Como funciona" (3 etapas reais) — sem
  numeração decorativa em outros lugares.
- Botões do WhatsApp em pílula verde; barra fixa no rodapé no celular.
- Sem animações de entrada; foco visível no teclado; respeita "reduzir movimento".

## Para quem constrói decidir

- Detalhes de espaçamento, tamanhos de fonte por breakpoint e layout de computador (2 colunas
  no topo: texto à esquerda, foto em arco à direita).
- Como reorganizar o JavaScript do institucional (telas de benefício), desde que o
  comportamento continue o mesmo.
- Obter os arquivos woff2 das fontes (pacotes @fontsource via npm).
