// Partes comuns das paginas geradas (blog e paginas de beneficio): cabecalho, rodape, medicao,
// aviso de cookies, etiquetas de SEO (Open Graph, Twitter) e dados estruturados.
export const WHATSAPP = '5598991496231';
export const AVISO = 'Conteúdo informativo, sem promessa de resultado. Cada caso é analisado individualmente.';
export const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// JSON dentro de <script>: "<" vira \u003c para nenhum texto conseguir fechar a tag
export const jsonSeguro = (obj) => JSON.stringify(obj, null, 2).replace(/</g, '\\u003c');

const gtmHead = `<!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-T9MX6M7Z');</script>
<!-- End Google Tag Manager -->`;

const gtmBody = `<!-- Google Tag Manager (noscript) -->
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-T9MX6M7Z"
height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<!-- End Google Tag Manager (noscript) -->`;

const iconeWa = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <symbol id="i-wa" viewBox="0 0 24 24"><path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .15 5.34.15 11.91c0 2.1.55 4.15 1.59 5.95L0 24l6.3-1.65a11.88 11.88 0 0 0 5.75 1.47h.01c6.57 0 11.91-5.34 11.91-11.91 0-3.18-1.24-6.17-3.45-8.43Zm-8.46 18.33h-.01a9.86 9.86 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.27c0-5.46 4.44-9.9 9.9-9.9 2.64 0 5.13 1.03 7 2.9a9.83 9.83 0 0 1 2.9 7c0 5.46-4.45 9.9-9.91 9.9Zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z"/></symbol>
</svg>`;

const cabecalho = `<header class="topo">
  <div class="wrap">
    <a class="marca" href="%BASE_URL%">
      <picture>
        <source type="image/avif" srcset="/img/weliton-avatar-112.avif 1x, /img/weliton-avatar-224.avif 2x">
        <source type="image/webp" srcset="/img/weliton-avatar-112.webp 1x, /img/weliton-avatar-224.webp 2x">
        <img src="/img/weliton-avatar-224.jpg" alt="Foto do advogado Weliton Morais" width="44" height="44" decoding="async">
      </picture>
      <div><strong>Dr. Weliton Morais</strong><span>Advogado previdenciarista, OAB/MA&nbsp;29.012</span></div>
    </a>
    <nav class="menu-blog" aria-label="Navegação"><a href="%BASE_URL%">Início</a><a href="%BASE_URL%blog/">Blog</a></nav>
  </div>
</header>`;

const rodape = (origem) => `<footer class="rodape">
  <div class="wrap">
    <div><strong>Weliton de Morais Soares</strong>, advogado, OAB/MA&nbsp;29.012</div>
    <div>Escritório em Altamira do Maranhão, MA. Atendimento online em todo o Brasil.</div>
    <div class="links">
      <a href="%BASE_URL%">Site do escritório</a>
      <a href="%BASE_URL%blog/">Blog</a>
      <a href="%BASE_URL%politica-de-privacidade/">Política de privacidade</a>
    </div>
    <p class="legal">${AVISO}</p>
  </div>
</footer>
<div class="cookies" id="cookies" role="region" aria-label="Aviso de cookies" hidden>
  <p>Usamos cookies do Google para medir visitas e cliques nesta página. <a href="%BASE_URL%politica-de-privacidade/">Saiba mais</a>.</p>
  <button type="button" id="cookies-ok">Entendi</button>
</div>
<script>
(function () {
  window.dataLayer = window.dataLayer || [];
  document.querySelectorAll('a.js-wa').forEach(function (a) {
    a.addEventListener('click', function () {
      var params = { origem_pagina: '${origem}', local_botao: a.getAttribute('data-local'), beneficio: a.getAttribute('data-beneficio') || undefined, pagina_url: location.pathname };
      window.dataLayer.push(Object.assign({ event: 'clique_whatsapp' }, params));
    });
  });
  var aviso = document.getElementById('cookies');
  var visto = false;
  try { visto = localStorage.getItem('aviso_cookies') === '1'; } catch (e) {}
  if (!visto) aviso.hidden = false;
  document.getElementById('cookies-ok').addEventListener('click', function () {
    aviso.hidden = true;
    try { localStorage.setItem('aviso_cookies', '1'); } catch (e) {}
  });
})();
</script>`;

export function pagina({titulo, descricao, canonical, ldjson, corpo, rascunho = false, origem = 'blog', tipo = 'article'}) {
  const lds = (Array.isArray(ldjson) ? ldjson : [ldjson])
    .map((o) => `<script type="application/ld+json">\n${jsonSeguro(o)}\n</script>`)
    .join('\n');
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${rascunho ? '<meta name="robots" content="noindex">\n' : ''}${gtmHead}
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(descricao)}">
<link rel="canonical" href="${canonical}">
<meta name="theme-color" content="#4a2545">
<meta property="og:type" content="${tipo}">
<meta property="og:locale" content="pt_BR">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(descricao)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="%VITE_SITE_URL%/img/og-weliton.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(titulo)}">
<meta name="twitter:description" content="${esc(descricao)}">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="preload" href="/fonts/young-serif-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/src/landing.css">
${lds}
</head>
<body class="neutro">
${gtmBody}
${iconeWa}
${rascunho ? '<p class="faixa-rascunho">Rascunho para aprovação: este texto só aparece na prévia e ainda não está no site.</p>\n' : ''}${cabecalho}
<main>
${corpo}
</main>
${rodape(origem)}
</body>
</html>
`;
}

