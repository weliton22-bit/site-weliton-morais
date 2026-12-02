// Gerador do blog: le os textos em Markdown (conteudo/blog/*.md) e escreve as paginas HTML
// que a Vite monta junto com o resto do site.
//
// Cabecalho de cada texto (entre as linhas ---):
//   titulo: ...            (vira o <h1> e o titulo no Google)
//   descricao: ...         (ate 160 caracteres; aparece no Google e na lista do blog)
//   data: AAAA-MM-DD
//   rascunho: sim | não    (rascunho nunca e publicado)
// O nome do arquivo vira o endereco: conteudo/blog/bpc-quem-tem-direito.md -> /blog/bpc-quem-tem-direito/
import fs from 'node:fs';
import path from 'node:path';
import {marked} from 'marked';

const WHATSAPP = '5598991496231';
const AVISO = 'Conteúdo informativo, sem promessa de resultado. Cada caso é analisado individualmente.';
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// JSON dentro de <script>: "<" vira < para nenhum texto conseguir fechar a tag
const jsonSeguro = (obj) => JSON.stringify(obj, null, 2).replace(/</g, '\\u003c');
const dataPorExtenso = (iso) => {
  const [a, m, d] = iso.split('-').map(Number);
  return `${d} de ${MESES[m - 1]} de ${a}`;
};

function lerTexto(arquivo) {
  const bruto = fs.readFileSync(arquivo, 'utf8').replace(/\r\n/g, '\n');
  const m = bruto.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) throw new Error(`${path.basename(arquivo)}: falta o cabeçalho entre linhas "---"`);
  const meta = {};
  for (const linha of m[1].split('\n')) {
    const i = linha.indexOf(':');
    if (i > 0) meta[linha.slice(0, i).trim()] = linha.slice(i + 1).trim();
  }
  for (const campo of ['titulo', 'descricao', 'data']) {
    if (!meta[campo]) throw new Error(`${path.basename(arquivo)}: falta "${campo}" no cabeçalho`);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(meta.data)) throw new Error(`${path.basename(arquivo)}: data deve ser AAAA-MM-DD`);
  return {
    titulo: meta.titulo,
    descricao: meta.descricao,
    data: meta.data,
    rascunho: /^(sim|true)$/i.test(meta.rascunho || ''),
    corpo: m[2],
  };
}

// Partes comuns das paginas do blog (cabecalho, rodape, medicao, aviso de cookies)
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

const rodape = `<footer class="rodape">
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
      var params = { origem_pagina: 'blog', local_botao: a.getAttribute('data-local'), texto_blog: location.pathname };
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

function pagina({titulo, descricao, canonical, ldjson, corpo, rascunho = false}) {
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
<meta property="og:type" content="article">
<meta property="og:locale" content="pt_BR">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(descricao)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="%VITE_SITE_URL%/img/og-weliton.jpg">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="preload" href="/fonts/young-serif-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/src/landing.css">
<script type="application/ld+json">
${jsonSeguro(ldjson)}
</script>
</head>
<body class="neutro">
${gtmBody}
${iconeWa}
${rascunho ? '<p class="faixa-rascunho">Rascunho para aprovação: este texto só aparece na prévia e ainda não está no site.</p>\n' : ''}${cabecalho}
<main>
${corpo}
</main>
${rodape}
</body>
</html>
`;
}

/**
 * Gera o blog.
 * incluirRascunhos: so nas previas, para o advogado aprovar; rascunho sai com faixa de aviso e noindex.
 * @param {{origem: string, destino: string, siteUrl: string, incluirRascunhos?: boolean}} opcoes
 * @returns {{slug: string, titulo: string, descricao: string, data: string, rascunho: boolean}[]} do mais novo ao mais antigo
 */
export function gerarBlog({origem, destino, siteUrl, incluirRascunhos = false}) {
  const arquivos = fs.existsSync(origem) ? fs.readdirSync(origem).filter((f) => f.endsWith('.md')) : [];
  const posts = [];
  for (const arquivo of arquivos) {
    const slug = arquivo.slice(0, -3);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
      throw new Error(`conteudo/blog/${arquivo}: use só letras minúsculas sem acento, números e hífen no nome do arquivo (ex.: bpc-quem-tem-direito.md)`);
    }
    const texto = lerTexto(path.join(origem, arquivo));
    if (!texto.rascunho || incluirRascunhos) posts.push({slug, ...texto});
  }
  posts.sort((a, b) => b.data.localeCompare(a.data));

  fs.rmSync(destino, {recursive: true, force: true});
  fs.mkdirSync(destino, {recursive: true});

  const autor = {'@type': 'Person', name: 'Weliton de Morais Soares', jobTitle: 'Advogado previdenciarista', identifier: 'OAB/MA 29.012'};

  for (const p of posts) {
    const canonical = `${siteUrl}/blog/${p.slug}/`;
    const msg = encodeURIComponent(`Olá, Dr. Weliton. Li o texto "${p.titulo}" no site e quero analisar o meu caso.`);
    const corpo = `<article class="artigo">
  <div class="wrap estreito">
    <p class="voltar-blog"><a href="%BASE_URL%blog/">&larr; Todos os textos</a></p>
    <h1>${esc(p.titulo)}</h1>
    <p class="data">Publicado em <time datetime="${p.data}">${dataPorExtenso(p.data)}</time> por Dr. Weliton Morais, OAB/MA&nbsp;29.012</p>
    <div class="conteudo-artigo">
${marked.parse(p.corpo, {async: false})}
    </div>
    <p class="aviso-artigo">${AVISO}</p>
    <div class="cta-artigo">
      <h2>Quer saber como isso se aplica ao seu caso?</h2>
      <p>Me conte a sua situação pelo WhatsApp. Eu respondo pessoalmente, o quanto antes.</p>
      <a class="btn js-wa" data-local="blog_final" href="https://wa.me/${WHATSAPP}?text=${msg}" target="_blank" rel="noopener"><svg class="wa" aria-hidden="true"><use href="#i-wa"/></svg>Conversar pelo WhatsApp</a>
    </div>
  </div>
</article>`;
    const html = pagina({
      titulo: `${p.titulo} | Dr. Weliton Morais`,
      descricao: p.descricao,
      canonical,
      ldjson: {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: p.titulo,
        description: p.descricao,
        datePublished: p.data,
        author: autor,
        mainEntityOfPage: canonical,
        image: `${siteUrl}/img/og-weliton.jpg`,
      },
      corpo,
      rascunho: p.rascunho,
    });
    fs.mkdirSync(path.join(destino, p.slug), {recursive: true});
    fs.writeFileSync(path.join(destino, p.slug, 'index.html'), html);
  }

  const itens = posts.length
    ? `<ul class="lista-posts">
${posts.map((p) => `      <li><a href="%BASE_URL%blog/${p.slug}/"><h2>${p.rascunho ? '[Rascunho] ' : ''}${esc(p.titulo)}</h2><p>${esc(p.descricao)}</p><time datetime="${p.data}">${dataPorExtenso(p.data)}</time></a></li>`).join('\n')}
    </ul>`
    : '<p class="lead">Ainda não há textos publicados.</p>';
  const indice = pagina({
    titulo: 'Blog: seus direitos no INSS explicados | Dr. Weliton Morais',
    descricao: 'Textos do advogado previdenciarista Weliton Morais sobre salário-maternidade, BPC/LOAS, aposentadoria e outros benefícios do INSS, em linguagem simples.',
    canonical: `${siteUrl}/blog/`,
    ldjson: {'@context': 'https://schema.org', '@type': 'Blog', name: 'Blog do Dr. Weliton Morais', url: `${siteUrl}/blog/`, author: autor},
    corpo: `<section class="texto">
  <div class="wrap estreito">
    <h1>Seus direitos no INSS, explicados</h1>
    <p class="lead">Notícias e orientações sobre benefícios do INSS, em linguagem simples.</p>
    ${itens}
  </div>
</section>`,
  });
  fs.writeFileSync(path.join(destino, 'index.html'), indice);

  return posts.map(({slug, titulo, descricao, data, rascunho}) => ({slug, titulo, descricao, data, rascunho}));
}
