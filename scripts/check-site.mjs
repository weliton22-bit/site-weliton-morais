// Verificacao do site depois do build (o "teste" do projeto).
// Uso: npm run check            (faz o build com BASE_PATH e verifica)
//      node scripts/check-site.mjs --no-build
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';

const BASE = '/site-weliton-morais/';
const DIST = 'dist';

if (!process.argv.includes('--no-build')) {
  const r = spawnSync('npx vite build', {
    shell: true,
    stdio: ['ignore', 'ignore', 'inherit'],
    env: {...process.env, BASE_PATH: BASE},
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
const areas = (lds) => JSON.stringify(lds.map((d) => d.areaServed).filter(Boolean));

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
  ];
  for (let linha of corpo.split(/\r?\n/)) {
    linha = linha.trim();
    if (!linha || linha.startsWith('#')) continue;
    linha = linha
      .replace(/^-\s+/, '')
      .replace(/^\d+\.\s+/, '')
      .replace(/^\*\*(Título|Subtítulo|Botão|Aviso):\*\*\s*/, '')
      .replace(/^Botão:\s*/, '')
      .replace(/\*\*/g, '');
    for (const parte of linha.split(/ — | · /)) if (parte.trim()) frases.push(norm(parte));
  }
  return frases;
}

const paginas = {
  institucional: 'index.html',
  anuncio: 'salario-maternidade/index.html',
  privacidade: 'politica-de-privacidade/index.html',
  erro404: '404.html',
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
  ok(!/["'\s,(]\/(img|fonts)\//.test(h + css), `${nome}: caminho /img ou /fonts sem o prefixo ${BASE}`);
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
  ok(h.includes('class="linha-tempo"'), 'anuncio: falta a linha do tempo (class="linha-tempo")');
  ok(!/todo o Brasil/i.test(t), 'anuncio: nao deve dizer "todo o Brasil"');
  const a = areas(ldjson(h, 'anuncio'));
  ok(a.includes('Maranhão') && a.includes('Piauí'), 'anuncio: areaServed deve ter Maranhão e Piauí');
  const title = (h.match(/<title>([^<]*)<\/title>/) || [])[1] || '';
  ok(title.length > 0 && title.length <= 70, `anuncio: <title> com ${title.length} caracteres (max 70)`);
}

// Institucional
if (html.institucional) {
  const h = html.institucional;
  ok(/todo o Brasil/i.test(texto(h)), 'institucional: deve dizer "todo o Brasil"');
  const a = areas(ldjson(h, 'institucional'));
  ok(/"@type":"Country","name":"Brasil"/.test(a), 'institucional: areaServed deve ser {"@type":"Country","name":"Brasil"}');
  const desc = (h.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
  ok(desc.length >= 120 && desc.length <= 160, `institucional: description com ${desc.length} caracteres (120 a 160)`);
}

// SEO tecnico
ok(fs.existsSync(path.join(DIST, 'sitemap.xml')), 'falta dist/sitemap.xml');
ok(/Sitemap:/.test(ler(path.join(DIST, 'robots.txt'))), 'falta dist/robots.txt com Sitemap:');

if (falhas.length) {
  console.error(`FALHOU (${falhas.length}):\n- ` + falhas.join('\n- '));
  process.exit(1);
}
console.log('OK: todas as verificacoes passaram');
