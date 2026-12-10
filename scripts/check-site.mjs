// Verificacao do site depois do build (o "teste" do projeto).
// Uso: npm run check            (build como no GitHub Pages: /site-weliton-morais/)
//      npm run check:vercel     (build como na Vercel: raiz do dominio)
//      node scripts/check-site.mjs --no-build
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';

const VERCEL = process.argv.includes('--vercel');
const BASE = VERCEL ? '/' : '/site-weliton-morais/';
// Endereco publico esperado em canonical, sitemap e robots
const SITE = VERCEL ? 'https://exemplo-teste.vercel.app' : 'https://weliton22-bit.github.io/site-weliton-morais';
const ENV_BUILD = VERCEL ? {VERCEL_PROJECT_PRODUCTION_URL: 'exemplo-teste.vercel.app'} : {};
const DIST = 'dist';

if (!process.argv.includes('--no-build')) {
  const r = spawnSync('npx vite build', {
    shell: true,
    stdio: ['ignore', 'ignore', 'inherit'],
    env: {...process.env, BASE_PATH: BASE, ...ENV_BUILD},
  });
  if (r.status !== 0) {
    console.error('Build falhou');
    process.exit(1);
  }
}

const falhas = [];
const ok = (cond, msg) => { if (!cond) falhas.push(msg); };

const ler = (f) => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '');
const texto = (html) =>
  html
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|\u00a0/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .replace(/ ([,.;:!?])/g, '$1');
const norm = (s) => s.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();

// CSS ligado a pagina (o do anuncio vem embutido; o do institucional em dist/assets)
function cssDa(html) {
  let css = '';
  for (const m of html.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"/g)) {
    css += ler(path.join(DIST, m[1].replace(BASE, '')));
  }
  for (const m of html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) css += m[1];
  return css;
}

function ldjson(html, nome) {
  const out = [];
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { out.push(JSON.parse(m[1])); } catch (e) { falhas.push(`${nome}: LD+JSON invalido (${e.message})`); }
  }
  return out;
}
// areaServed de cada ficha, inclusive as que vem agrupadas em "@graph"
const areas = (lds) => JSON.stringify(lds.flatMap((d) => (d['@graph'] ? d['@graph'] : [d])).map((d) => d.areaServed).filter(Boolean));

// Frases aprovadas do anuncio, tiradas do proprio arquivo de textos
function textosAnuncio() {
  const md = ler('conteudo/textos-pagina-anuncio.md');
  const corpo = md.slice(md.indexOf('## 1.'));
  const frases = [
    'Esta página é para você se',
    'As duas dúvidas que mais ouço',
    'Como funciona o atendimento',
    'Quem vai cuidar do seu caso',
    'Perguntas frequentes',
    'O benefício em poucas palavras',
  ];
  for (let linha of corpo.split(/\r?\n/)) {
    linha = linha.trim();
    if (!linha || linha.startsWith('#')) continue;
    linha = linha
      .replace(/^-\s+/, '')
      .replace(/^\d+\.\s+/, '')
      .replace(/^\*\*(Título|Subtítulo|Botão|Aviso):\*\*\s*/, '')
      .replace(/^Botão:\s*/, '')
      .replace(/\*\*/g, '')
      // notas de controle no arquivo, ex.: "(aprovado em 01/12/2026)", nao aparecem na pagina
      .replace(/\s*\((aprovado|lista montada|montado)[^)]*\)\s*$/, '');
    for (const parte of linha.split(/ — | · /)) if (parte.trim()) frases.push(norm(parte));
  }
  return frases;
}

const paginas = {
  institucional: 'index.html',
  anuncio: 'salario-maternidade/index.html',
  privacidade: 'politica-de-privacidade/index.html',
  erro404: '404.html',
  blog: 'blog/index.html',
};

const html = {};
for (const [nome, arq] of Object.entries(paginas)) {
  const h = ler(path.join(DIST, arq));
  html[nome] = h;
  ok(h, `${nome}: ${arq} nao existe no dist`);
  if (!h) continue;
  const css = cssDa(h);
  // No institucional cada tela (home, beneficio, agradecimento) tem o seu <h1>; a home precisa de exatamente 1
  const escopo = nome === 'institucional' ? (h.match(/<main id="view-home"[\s\S]*?<\/main>/) || [''])[0] : h;
  ok((escopo.match(/<h1[\s>]/g) || []).length === 1, `${nome}: precisa ter exatamente 1 <h1>`);
  ok(h.includes('GTM-T9MX6M7Z'), `${nome}: sem GTM-T9MX6M7Z`);
  for (const img of h.match(/<img\b[^>]*>/g) || []) ok(/\salt=/.test(img), `${nome}: imagem sem alt: ${img.slice(0, 80)}`);
  for (const proibido of ['fonts.googleapis', 'Fraunces', "'Inter'", '10 minutos'])
    ok(!(h + css).includes(proibido), `${nome}: contem "${proibido}"`);
  ok(/Young Serif/.test(h + css), `${nome}: fonte Young Serif nao usada`);
  // Na Vercel o site fica na raiz, entao /img e /fonts sao o caminho certo
  if (!VERCEL) ok(!/["'\s,(]\/(img|fonts)\//.test(h + css),`${nome}: caminho /img ou /fonts sem o prefixo ${BASE}`);
  for (const img of h.match(/<img\b[^>]*fetchpriority="high"[^>]*>/g) || [])
    ok(!/loading="lazy"/.test(img), `${nome}: imagem principal com loading="lazy"`);
}

// Anuncio
if (html.anuncio) {
  const h = html.anuncio;
  const t = texto(h);
  for (const local of ['cabecalho', 'topo', 'meio', 'final', 'barra_fixa'])
    ok(h.includes(`data-local="${local}"`), `anuncio: falta botao data-local="${local}"`);
  for (const frase of textosAnuncio()) ok(t.includes(frase), `anuncio: texto aprovado ausente: "${frase.slice(0, 70)}"`);
  // A barra fixa tem altura variavel (texto em 2 linhas, area segura do iPhone): o JS mede e o CSS usa
  ok(h.includes("setProperty('--barra-h'") && /bottom:\s*calc\(var\(--barra-h/.test(h),'anuncio: aviso de cookies precisa ficar acima da altura real da barra (--barra-h)');
  // No celular a foto grande do topo nao e baixada (o cabecalho ja mostra o retrato pequeno)
  const fotoTopo = (h.match(/<figure class="arco[^"]*"[\s\S]*?<\/figure>/) || [''])[0];
  ok(/<source media="\(max-width: 899px\)" srcset="data:image\/gif/.test(fotoTopo), 'anuncio: foto grande do topo nao deve ser baixada no celular');
  ok(h.includes('class="resumo"') && h.includes('class="quem-direito"') && h.includes('class="documentos"'), 'anuncio: faltam as secoes resumo, quem-direito ou documentos');
  ok(h.includes('class="linha-tempo"'), 'anuncio: falta a linha do tempo (class="linha-tempo")');
  ok(!/todo o Brasil/i.test(t), 'anuncio: nao deve dizer "todo o Brasil"');
  const a = areas(ldjson(h, 'anuncio'));
  ok(a.includes('Maranhão') && a.includes('Piauí'), 'anuncio: areaServed deve ter Maranhão e Piauí');
  // Tamanho do <title>: conferido junto com o SEO de todas as paginas, mais abaixo
}

// Institucional
if (html.institucional) {
  const h = html.institucional;
  ok(/todo o Brasil/i.test(texto(h)), 'institucional: deve dizer "todo o Brasil"');
  const a = areas(ldjson(h, 'institucional'));
  ok(/"@type":"Country","name":"Brasil"/.test(a), 'institucional: areaServed deve ser {"@type":"Country","name":"Brasil"}');
  const desc = (h.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
  ok(desc.length >= 120 && desc.length <= 160, `institucional: description com ${desc.length} caracteres (120 a 160)`);
  ok(!h.includes('ADS_MATERNIDADE_DESCRIPTION'), 'institucional: texto antigo ADS_MATERNIDADE_DESCRIPTION (sem uso) ainda no codigo');
}

// Foco visivel tambem sobre o fundo ameixa escuro (cookies e rodape): moldura branca
if (html.anuncio)
  ok(/\.rodape a:focus-visible[^{]*\{\s*outline-color:\s*#fff/.test(cssDa(html.anuncio)), 'anuncio: foco no rodape/cookies deve ter moldura branca');

// Icone da aba leve e com as cores novas
const ico = path.join(DIST, 'favicon.ico');
ok(fs.existsSync(ico) && fs.statSync(ico).size < 10240, `favicon.ico com ${fs.existsSync(ico) ? fs.statSync(ico).size : 0} bytes (max 10 KB)`);
ok(!/#064E3B|#FBBF24/i.test(ler(path.join(DIST, 'favicon.svg'))), 'favicon.svg ainda com as cores antigas (verde/dourado)');

// A publicacao agora e so pela Vercel
ok(!fs.existsSync('.github/workflows/deploy.yml'), 'ainda existe .github/workflows/deploy.yml (GitHub Pages)');

// SEO tecnico
const sitemap = ler(path.join(DIST, 'sitemap.xml'));
for (const p of ['/', '/salario-maternidade/', '/politica-de-privacidade/', '/blog/'])
  ok(sitemap.includes(`<loc>${SITE}${p}</loc>`), `sitemap.xml sem <loc>${SITE}${p}</loc>`);

// Blog: cada texto publicado vira pagina e entra no sitemap; rascunho nunca vai ao ar
const BLOG = 'conteudo/blog';
for (const arq of fs.existsSync(BLOG) ? fs.readdirSync(BLOG).filter((f) => f.endsWith('.md')) : []) {
  const slug = arq.slice(0, -3);
  const rascunho = /^rascunho:\s*(sim|true)\s*$/im.test(ler(path.join(BLOG, arq)));
  const pag = path.join(DIST, 'blog', slug, 'index.html');
  if (rascunho) {
    ok(!fs.existsSync(pag), `blog: rascunho ${arq} foi publicado`);
    ok(!sitemap.includes(`/blog/${slug}/`), `blog: rascunho ${arq} esta no sitemap`);
    ok(!(html.blog || '').includes(`blog/${slug}/`), `blog: rascunho ${arq} aparece na lista`);
  } else {
    ok(fs.existsSync(pag), `blog: texto ${arq} nao foi gerado`);
    ok(sitemap.includes(`<loc>${SITE}/blog/${slug}/</loc>`), `blog: texto ${arq} fora do sitemap`);
  }
}
if (html.institucional) ok(/href="[^"]*blog\/"/.test(html.institucional), 'institucional: falta link para o blog');

// Calculadora de prazo do salario-maternidade (institucional, #prazo): textos fixos aprovados na pagina
if (html.institucional) {
  const h = html.institucional;
  const t = texto(h);
  ok(h.includes('id="prazo"') && h.includes('id="form-prazo"') && h.includes('id="resultado-prazo"'), 'prazo: falta a secao da calculadora');
  ok(h.includes('data-local="calculadora_prazo"'), 'prazo: botao do WhatsApp sem data-local="calculadora_prazo"');
  const mdPrazo = ler('conteudo/calculadora-prazo.md');
  for (const rotulo of ['Título', 'Explicação', 'Campo', 'Botão', 'Aviso', 'Botão do WhatsApp']) {
    const frase = (mdPrazo.match(new RegExp(`^- ${rotulo}: (.*)$`, 'm')) || [])[1] || '';
    ok(frase && t.includes(norm(frase)), `prazo: texto aprovado ausente (${rotulo}): "${frase.slice(0, 60)}"`);
  }
  const msg = (mdPrazo.match(/^- Mensagem do WhatsApp: (.*)$/m) || [])[1] || '';
  ok(h.includes(encodeURIComponent(msg.trim())), 'prazo: mensagem do WhatsApp diferente da aprovada');
}

// Checklist de documentos (institucional): cada item aprovado em conteudo/checklist-documentos.md esta na pagina
if (html.institucional) {
  const h = html.institucional;
  const t = texto(h);
  ok(h.includes('id="documentos"'), 'checklist: falta a secao id="documentos"');
  for (const slug of ['salario-maternidade', 'bpc-loas', 'auxilio-doenca', 'aposentadorias', 'pensao-por-morte', 'auxilio-acidente', 'aposentadoria-por-invalidez'])
    ok(h.includes(`data-painel="${slug}"`), `checklist: falta o painel ${slug}`);
  ok(h.includes('data-local="checklist"'), 'checklist: botao do WhatsApp sem data-local="checklist"');
  ok(h.includes('id="btn-checklist-beneficio"'), 'checklist: falta o atalho nas telas de beneficio');
  const md = ler('conteudo/checklist-documentos.md');
  for (let linha of md.split(/\r?\n/)) {
    if (!linha.startsWith('- ')) continue;
    linha = linha.slice(2).trim();
    const rotulo = linha.match(/^(Título|Subtítulo|Aviso|Botão|Mensagem do WhatsApp):\s*(.*)$/);
    if (rotulo) {
      if (rotulo[1] === 'Mensagem do WhatsApp') continue; // montada no clique, com o beneficio escolhido
      linha = rotulo[2];
    }
    ok(t.includes(norm(linha)), `checklist: item aprovado ausente: "${linha.slice(0, 70)}"`);
  }
}
ok(ler(path.join(DIST, 'robots.txt')).includes(`Sitemap: ${SITE}/sitemap.xml`), `robots.txt sem "Sitemap: ${SITE}/sitemap.xml"`);
if (html.anuncio)
  ok(html.anuncio.includes(`<link rel="canonical" href="${SITE}/salario-maternidade/">`), `anuncio: canonical deve ser ${SITE}/salario-maternidade/`);

// Paginas proprias de cada beneficio (antes eram telas dentro da pagina inicial, invisiveis para o Google)
const BENEFICIOS = ['bpc-loas', 'auxilio-doenca', 'aposentadorias', 'pensao-por-morte', 'auxilio-acidente', 'aposentadoria-por-invalidez'];
for (const slug of BENEFICIOS) {
  const h = ler(path.join(DIST, slug, 'index.html'));
  ok(h, `beneficio: pagina /${slug}/ nao foi gerada`);
  if (!h) continue;
  ok((h.match(/<h1[\s>]/g) || []).length === 1, `beneficio ${slug}: precisa de exatamente 1 <h1>`);
  ok(h.includes('GTM-T9MX6M7Z'), `beneficio ${slug}: sem GTM`);
  ok(/data-local="pagina_beneficio_topo"/.test(h) && /data-local="pagina_beneficio_final"/.test(h), `beneficio ${slug}: botoes do WhatsApp sem medicao`);
  ok(h.includes(`#documentos/${slug}`), `beneficio ${slug}: falta link para o checklist`);
  ok(/"@type": ?"BreadcrumbList"/.test(h), `beneficio ${slug}: falta BreadcrumbList`);
  ok(sitemap.includes(`<loc>${SITE}/${slug}/</loc>`), `beneficio ${slug}: fora do sitemap`);
  if (html.institucional) ok(new RegExp(`href="[^"]*${slug}/"`).test(html.institucional), `institucional: falta link de verdade para /${slug}/`);
}

// SEO em todas as paginas publicas: titulo, descricao, canonical, Open Graph, idioma
function paginasHtml(dir, rel = '') {
  const out = [];
  for (const f of fs.readdirSync(dir, {withFileTypes: true})) {
    if (f.isDirectory() && f.name !== 'assets') out.push(...paginasHtml(path.join(dir, f.name), rel + f.name + '/'));
    else if (f.name === 'index.html') out.push(rel);
  }
  return out;
}
const attr = (h, re) => ((h.match(re) || [])[1] || '').replace(/&amp;/g, '&').replace(/&quot;/g, '"');
// Textos aprovados da pagina inicial (conteudo/textos-home-seo.json): H1, Como funciona, Quando procurar, 3 perguntas
if (html.institucional) {
  const tx = JSON.parse(ler('conteudo/textos-home-seo.json'));
  const h = html.institucional;
  const t = texto(h);
  const h1 = texto((h.match(/<main id="view-home"[\s\S]*?<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || '').trim();
  ok(h1 === norm(tx.titulo), `home: titulo principal (h1) deve ser "${tx.titulo}" (veio "${h1}")`);
  const frases = [tx.comoFuncionaTitulo, tx.comoFuncionaTexto, tx.quandoTitulo, tx.quandoAbertura, ...tx.quandoItens, tx.quandoFecho, ...tx.perguntas.flat()];
  for (const f of frases) ok(t.includes(norm(f)), `home: texto aprovado ausente: "${f.slice(0, 60)}"`);
  const faq = ldjson(h, 'institucional').find((d) => d['@type'] === 'FAQPage');
  for (const [p] of tx.perguntas) ok(faq && faq.mainEntity.some((q) => q.name === p), `home: pergunta "${p}" fora do FAQPage`);
}

// Ficha de identificacao para o Google (dados estruturados) na pagina inicial: liga o nome do advogado,
// o escritorio, o site e o Instagram como a mesma pessoa/entidade
if (html.institucional) {
  const lds = ldjson(html.institucional, 'institucional');
  const todos = lds.flatMap((d) => (d['@graph'] ? d['@graph'] : [d]));
  const pessoa = todos.find((d) => d['@type'] === 'Person' || (Array.isArray(d['@type']) && d['@type'].includes('Person')));
  const escritorio = todos.find((d) => d['@type'] === 'LegalService');
  const site = todos.find((d) => d['@type'] === 'WebSite');
  ok(pessoa, 'ficha: falta a pessoa (Person) na pagina inicial');
  if (pessoa) {
    ok(pessoa.name === 'Weliton Morais', 'ficha: nome da pessoa deve ser "Weliton Morais"');
    for (const n of ['Weliton de Morais Soares', 'Dr. Weliton Morais'])
      ok((pessoa.alternateName || []).includes(n), `ficha: falta a variacao de nome "${n}"`);
    ok((pessoa.sameAs || []).includes('https://www.instagram.com/adv.welitonmorais/'), 'ficha: falta o Instagram da pessoa');
    ok(pessoa.url === `${SITE}/`, 'ficha: url da pessoa deve ser o site');
    ok(/OAB\/MA 29\.012/.test(JSON.stringify(pessoa)), 'ficha: falta a OAB/MA 29.012 na pessoa');
  }
  ok(escritorio && escritorio.url === `${SITE}/` && escritorio.founder && escritorio.founder['@id'] === (pessoa || {})['@id'], 'ficha: escritorio (LegalService) precisa do url do site e apontar para a pessoa');
  ok(site && site.url === `${SITE}/` && site.publisher, 'ficha: falta o WebSite ligado ao escritorio');
}

// Frases com termos populares aprovadas para o texto visivel das paginas (conteudo/termos-populares.json)
const frasesPopulares = JSON.parse(ler('conteudo/termos-populares.json') || '{}');
for (const [slug, frases] of Object.entries(frasesPopulares)) {
  if (slug.startsWith('_')) continue;
  const t = texto(ler(path.join(DIST, slug, 'index.html'))).replace(/&quot;/g, '"');
  for (const f of frases) ok(t.includes(norm(f)), `texto /${slug}/: frase aprovada ausente: "${f.slice(0, 60)}"`);
}

// Termos populares aprovados (como o segurado pesquisa), alem do termo tecnico: [no titulo, na descricao]
const TERMOS_POPULARES = {
  'bpc-loas/': ['benefício do idoso', 'benefício do idoso'],
  'auxilio-doenca/': ['Afastamento pelo INSS', 'encostar pelo INSS'],
  'aposentadorias/': ['rural', 'lavrador'],
  'pensao-por-morte/': ['pensão da viúva', 'viúva'],
  'auxilio-acidente/': ['indenização do INSS', 'sequela'],
  'salario-maternidade/': ['auxílio-maternidade', 'auxílio-maternidade'],
  'aposentadoria-por-invalidez/': ['incapacidade permanente', 'incapacidade permanente'],
};
const titulosVistos = new Map();
const descricoesVistas = new Map();
for (const rota of paginasHtml(DIST)) {
  const h = ler(path.join(DIST, rota, 'index.html'));
  const nome = '/' + rota;
  const url = `${SITE}/${rota}`;
  const titulo = attr(h, /<title>([^<]*)<\/title>/);
  const desc = attr(h, /<meta name="description" content="([^"]*)"/);
  ok(/<html lang="pt-BR"/.test(h), `seo ${nome}: falta lang="pt-BR"`);
  // O Google mostra ~60 caracteres: as palavras de busca (antes do " | ") precisam caber; o nome pode ser cortado
  const principal = titulo.split(' | ')[0];
  ok(titulo.length >= 30 && titulo.length <= 85 && principal.length <= 62, `seo ${nome}: titulo com ${titulo.length} caracteres e parte principal com ${principal.length} (max 85 e 62): "${titulo}"`);
  ok(desc.length >= 120 && desc.length <= 160, `seo ${nome}: description com ${desc.length} caracteres (120 a 160)`);
  // Cada pagina com titulo e descricao so dela
  ok(!titulosVistos.has(titulo), `seo ${nome}: mesmo titulo de ${titulosVistos.get(titulo)}`);
  ok(!descricoesVistas.has(desc), `seo ${nome}: mesma descricao de ${descricoesVistas.get(desc)}`);
  titulosVistos.set(titulo, nome);
  descricoesVistas.set(desc, nome);
  if (TERMOS_POPULARES[rota]) {
    const [noTitulo, naDescricao] = TERMOS_POPULARES[rota];
    ok(titulo.includes(noTitulo), `seo ${nome}: titulo sem o termo popular "${noTitulo}"`);
    ok(desc.includes(naDescricao), `seo ${nome}: descricao sem o termo popular "${naDescricao}"`);
  }
  ok(attr(h, /<link rel="canonical"[^>]*href="([^"]*)"/) === url, `seo ${nome}: canonical deve ser ${url}`);
  ok(attr(h, /<meta property="og:url"[^>]*content="([^"]*)"/) === url, `seo ${nome}: og:url deve ser ${url}`);
  ok(attr(h, /<meta property="og:title"[^>]*content="([^"]*)"/).length > 10, `seo ${nome}: falta og:title`);
  ok(attr(h, /<meta property="og:description"[^>]*content="([^"]*)"/).length > 50, `seo ${nome}: falta og:description`);
  ok(/<meta property="og:image"[^>]*content="https?:\/\//.test(h), `seo ${nome}: falta og:image absoluta`);
  ok(/<meta name="twitter:card"/.test(h), `seo ${nome}: falta twitter:card`);
}

if (falhas.length) {
  console.error(`FALHOU (${falhas.length}):\n- ` + falhas.join('\n- '));
  process.exit(1);
}
console.log('OK: todas as verificacoes passaram');
