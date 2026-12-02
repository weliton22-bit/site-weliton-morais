# Blog do site — design curto

Data: 01/12/2026 · Branch: `blog` · Aprovado pelo cliente na conversa ("Sim, montar o blog").

## Intenção
Trazer visitas do Google sem anúncio pago, com textos informativos sobre benefícios do INSS,
dentro do Provimento 205/2021 da OAB (informativo, sem promessa de resultado, sem captação
apelativa, sem preço, sem caso identificável de cliente).

## Objetivos
- O cliente escreve cada post num arquivo Markdown em `conteudo/blog/` (título, descrição, data,
  `rascunho: sim/não` no topo).
- Cada post vira `/blog/<nome-do-arquivo>/` no visual do site (tom neutro), com foto pequena,
  nome e OAB, aviso "conteúdo informativo" e botão do WhatsApp no fim.
- Lista dos posts em `/blog/`, do mais novo ao mais antigo.
- Posts publicados entram no `sitemap.xml`; rascunhos não são publicados.
- Link "Blog" no menu e no rodapé do institucional. A página de anúncio não ganha menu
  (página de anúncio não deve ter saídas).
- Medição: `clique_whatsapp` com `origem_pagina: "blog"` e `local_botao: "blog_final"`.

## Fora do escopo
Comentários, busca, categorias, painel de edição. Textos dos posts (o cliente aprova cada um).

## Caminhos considerados
1. **Gerador simples dentro do build atual (escolhido):** um script lê os Markdown e escreve as
   páginas HTML que a Vite já sabe montar; funciona igual no computador e na Vercel.
2. Migrar para um gerador de blog (Astro etc.): refaria o site inteiro, sem necessidade.
3. CMS externo: custo, conta nova e mais uma coisa para manter.

## Decisões
- Biblioteca `marked@18.2.0` (fixa) para converter Markdown.
- As páginas geradas ficam em `blog/` e são ignoradas pelo Git (são recriadas a cada build).
- Primeiro post escrito pelo Claude a partir de textos já aprovados, entregue como **rascunho**
  para o cliente aprovar.
