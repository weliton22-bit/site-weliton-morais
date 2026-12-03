// Testes do gerador do blog (scripts/blog.mjs). Uso: npm run test:blog
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {gerarBlog} from './blog.mjs';

const SITE = 'https://exemplo.test';
const falhas = [];
const teste = (nome, fn) => { try { fn(); } catch (e) { falhas.push(`${nome}: ${e.message}`); } };
const igual = (a, b, msg) => { if (a !== b) throw new Error(`${msg} (esperado ${JSON.stringify(b)}, veio ${JSON.stringify(a)})`); };
const sim = (c, msg) => { if (!c) throw new Error(msg); };
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'blog-'));
const ler = (f) => fs.readFileSync(f, 'utf8');

teste('rascunho nao e publicado', () => {
  const d = tmp();
  const posts = gerarBlog({origem: 'scripts/fixtures/blog', destino: d, siteUrl: SITE});
  sim(!posts.some((p) => p.slug === 'rascunho'), 'rascunho apareceu na lista');
  sim(!fs.existsSync(path.join(d, 'rascunho')), 'pasta do rascunho foi criada');
  sim(!ler(path.join(d, 'index.html')).includes('Texto em rascunho'), 'rascunho aparece no indice');
});

teste('lista do mais novo ao mais antigo', () => {
  const posts = gerarBlog({origem: 'scripts/fixtures/blog', destino: tmp(), siteUrl: SITE});
  igual(posts.map((p) => p.slug).join(','), 'aspas-e-sinais,publicado', 'ordem');
});

teste('pagina do post completa', () => {
  const d = tmp();
  gerarBlog({origem: 'scripts/fixtures/blog', destino: d, siteUrl: SITE});
  const h = ler(path.join(d, 'publicado', 'index.html'));
  igual((h.match(/<h1[\s>]/g) || []).length, 1, 'quantidade de h1');
  sim(h.includes('GTM-T9MX6M7Z'), 'sem GTM');
  sim(h.includes(`<link rel="canonical" href="${SITE}/blog/publicado/">`), 'canonical');
  sim(h.includes('<strong>negrito</strong>') && h.includes('<h2'), 'markdown nao convertido');
  sim(h.includes('Conteúdo informativo, sem promessa de resultado. Cada caso é analisado individualmente.'), 'sem aviso OAB');
  sim(h.includes('data-local="blog_final"') && h.includes("origem_pagina: 'blog'"), 'sem medicao do WhatsApp');
  sim(h.includes(encodeURIComponent('Olá, Dr. Weliton. Li o texto "Texto publicado de teste" no site e quero analisar o meu caso.')), 'mensagem do WhatsApp');
  const ld = JSON.parse(h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  igual(ld['@type'], 'BlogPosting', 'tipo do JSON-LD');
  igual(ld.datePublished, '2026-11-20', 'data no JSON-LD');
});

teste('titulo com aspas e sinais nao quebra HTML nem JSON-LD', () => {
  const d = tmp();
  gerarBlog({origem: 'scripts/fixtures/blog', destino: d, siteUrl: SITE});
  const h = ler(path.join(d, 'aspas-e-sinais', 'index.html'));
  sim(h.includes('<h1>Pedido &quot;negado&quot; e a regra &lt; 10 contribuições</h1>'), 'h1 sem escape');
  sim(h.includes('content="Descrição com &quot;aspas&quot; &amp; sinais &lt;b&gt;."'), 'meta description sem escape');
  const ld = JSON.parse(h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  igual(ld.headline, 'Pedido "negado" e a regra < 10 contribuições', 'headline');
  sim(!h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1].includes('<'), 'JSON-LD com "<" sem escape (poderia fechar o script)');
});

teste('pasta vazia gera indice com mensagem', () => {
  const d = tmp();
  const posts = gerarBlog({origem: 'scripts/fixtures/blog-vazio', destino: d, siteUrl: SITE});
  igual(posts.length, 0, 'posts');
  sim(ler(path.join(d, 'index.html')).includes('Ainda não há textos publicados.'), 'mensagem de vazio');
});

teste('na previa o rascunho aparece marcado e fora do Google', () => {
  const d = tmp();
  const posts = gerarBlog({origem: 'scripts/fixtures/blog', destino: d, siteUrl: SITE, incluirRascunhos: true});
  const r = posts.find((p) => p.slug === 'rascunho');
  sim(r && r.rascunho === true, 'rascunho deveria vir na lista marcado como rascunho');
  const h = ler(path.join(d, 'rascunho', 'index.html'));
  sim(h.includes('<meta name="robots" content="noindex">'), 'rascunho sem noindex');
  sim(h.includes('class="faixa-rascunho"'), 'rascunho sem a faixa de aviso');
  sim(ler(path.join(d, 'index.html')).includes('Texto em rascunho'), 'rascunho fora da lista da previa');
  const pub = ler(path.join(d, 'publicado', 'index.html'));
  sim(!pub.includes('noindex') && !pub.includes('faixa-rascunho'), 'texto publicado marcado como rascunho');
});

teste('nome de arquivo invalido e recusado', () => {
  let erro = '';
  try { gerarBlog({origem: 'scripts/fixtures/blog-invalido', destino: tmp(), siteUrl: SITE}); } catch (e) { erro = e.message; }
  sim(erro.includes('Nome Errado.md'), `erro deveria citar o arquivo (veio "${erro}")`);
});

if (falhas.length) { console.error(`FALHOU (${falhas.length}):\n- ` + falhas.join('\n- ')); process.exit(1); }
console.log('OK: testes do blog passaram');
