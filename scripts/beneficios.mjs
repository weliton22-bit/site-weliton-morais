// Paginas proprias de cada beneficio (/bpc-loas/, /aposentadorias/ ...).
// O conteudo vem do BENEFITS_DATA do index.html (mesmo texto das telas antigas, sem duplicar),
// e o titulo/descricao para o Google vem de conteudo/seo-beneficios.json.
// O salario-maternidade nao entra: ele ja tem a pagina propria do anuncio (/salario-maternidade/).
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {WHATSAPP, esc, pagina} from './pagina-base.mjs';

export const SLUGS = ['bpc-loas', 'auxilio-doenca', 'aposentadorias', 'pensao-por-morte', 'auxilio-acidente', 'aposentadoria-por-invalidez'];

/** Le o objeto BENEFITS_DATA que esta dentro do JavaScript do index.html. */
export function lerBeneficios(indexHtml) {
  const h = fs.readFileSync(indexHtml, 'utf8');
  const i = h.indexOf('var BENEFITS_DATA = ');
  // o objeto termina no primeiro "};" depois do ultimo beneficio (os objetos internos fecham com "}" ou "},")
  const fim = h.indexOf('};', h.indexOf("'auxilio-acidente': {", i));
  if (i < 0 || fim < 0) throw new Error(`${indexHtml}: nao achei BENEFITS_DATA`);
  const ctx = {};
  vm.runInNewContext(h.slice(i, fim + 2).replace('var BENEFITS_DATA', 'BENEFITS_DATA'), ctx);
  return ctx.BENEFITS_DATA;
}

const linkWhats = (nome) =>
  `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`Olá, Dr. Weliton Morais! Vim pelo site do escritório, li sobre ${nome} e gostaria de uma análise previdenciária do meu caso.`)}`;

/**
 * Escreve <raiz>/<slug>/index.html para cada beneficio.
 * @param {{indexHtml: string, seo: string, raiz: string, siteUrl: string}} opcoes
 * @returns {string[]} slugs gerados
 */
export function gerarBeneficios({indexHtml, seo, raiz, siteUrl}) {
  const dados = lerBeneficios(indexHtml);
  const metas = JSON.parse(fs.readFileSync(seo, 'utf8'));
  const outros = (atual) =>
    [...SLUGS.filter((s) => s !== atual).map((s) => [`%BASE_URL%${s}/`, dados[s].shortName]), ['%BASE_URL%salario-maternidade/', 'Salário-maternidade']]
      .map(([href, nome]) => `<a href="${href}">${esc(nome)}</a>`)
      .join('\n        ');

  for (const slug of SLUGS) {
    const d = dados[slug];
    const m = metas[slug];
    if (!d) throw new Error(`BENEFITS_DATA sem "${slug}"`);
    if (!m) throw new Error(`${seo}: falta "${slug}"`);
    const canonical = `${siteUrl}/${slug}/`;
    const wa = linkWhats(d.shortName);
    const corpo = `<nav class="migalhas wrap" aria-label="Você está aqui"><a href="%BASE_URL%">Início</a> <span aria-hidden="true">›</span> <span>${esc(d.shortName)}</span></nav>
<section class="hero-beneficio">
  <div class="wrap estreito">
    <p class="olho-beneficio">${esc(d.eyebrow)}</p>
    <h1>${esc(d.title)}</h1>
    <p class="lead">${esc(d.subtitle)}</p>
    <a class="btn js-wa" data-local="pagina_beneficio_topo" data-beneficio="${esc(d.shortName)}" href="${wa}" target="_blank" rel="noopener"><svg class="wa" aria-hidden="true"><use href="#i-wa"/></svg>Enviar meu caso para análise</a>
    <p class="aviso">Sua mensagem é respondida pessoalmente, o quanto antes.</p>
  </div>
</section>
<section class="bloco alt">
  <div class="wrap estreito">
    <h2>Entenda o seu direito</h2>
    ${d.whatIs.map((p) => `<p class="paragrafo-beneficio">${esc(p)}</p>`).join('\n    ')}
  </div>
</section>
<section class="bloco">
  <div class="wrap">
    <h2>Resumo prático</h2>
    <dl class="resumo resumo-4">
      ${d.highlights.map((x) => `<div><dt>${esc(x.value)}</dt><dd><strong>${esc(x.label)}.</strong> ${esc(x.detail)}</dd></div>`).join('\n      ')}
    </dl>
  </div>
</section>
<section class="bloco alt">
  <div class="wrap">
    <h2>${esc(d.reqHeading)}</h2>
    <ul class="quem-direito">
      ${d.requirements.map((r) => `<li><h3>${esc(r.title)}</h3><p>${esc(r.desc)}</p></li>`).join('\n      ')}
    </ul>
    <div class="documentos">
      <h3>Quais documentos separar?</h3>
      <p class="lead">Veja a lista do ${esc(d.shortName)} e marque o que você já tem.</p>
      <p><a class="link-forte" href="%BASE_URL%#documentos/${slug}">Ver documentos para este benefício</a></p>
    </div>
  </div>
</section>
<section class="final">
  <div class="wrap">
    <h2>Tem dúvidas se você tem direito a este benefício?</h2>
    <p>Envie sua situação pelo WhatsApp para receber orientação jurídica individualizada sobre documentação, requisitos e viabilidade do seu pedido junto ao INSS.</p>
    <a class="btn js-wa" data-local="pagina_beneficio_final" data-beneficio="${esc(d.shortName)}" href="${wa}" target="_blank" rel="noopener"><svg class="wa" aria-hidden="true"><use href="#i-wa"/></svg>Enviar meu caso para análise</a>
    <p class="aviso">Sua mensagem é respondida pessoalmente, o quanto antes.</p>
  </div>
</section>
<section class="bloco">
  <div class="wrap">
    <h2>Consultar outros benefícios</h2>
    <p class="outros-beneficios">
        ${outros(slug)}
    </p>
  </div>
</section>`;
    const html = pagina({
      titulo: m.titulo,
      descricao: m.descricao,
      canonical,
      tipo: 'website',
      origem: 'site_institucional',
      ldjson: [
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            {'@type': 'ListItem', position: 1, name: 'Início', item: `${siteUrl}/`},
            {'@type': 'ListItem', position: 2, name: d.shortName, item: canonical},
          ],
        },
        {
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: d.title,
          serviceType: `Advocacia previdenciária: ${d.shortName}`,
          description: d.subtitle,
          url: canonical,
          areaServed: {'@type': 'Country', name: 'Brasil'},
          provider: {
            '@id': `${siteUrl}/#escritorio`,
            '@type': 'LegalService',
            name: 'Weliton Morais Advocacia',
            telephone: '+55 98 99149-6231',
            address: {'@type': 'PostalAddress', addressLocality: 'Altamira do Maranhão', addressRegion: 'MA', addressCountry: 'BR'},
          },
        },
      ],
      corpo,
    });
    fs.mkdirSync(path.join(raiz, slug), {recursive: true});
    fs.writeFileSync(path.join(raiz, slug, 'index.html'), html);
  }
  return SLUGS;
}
