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
import {WHATSAPP, AVISO, esc, pagina} from './pagina-base.mjs';

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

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

  const autor = {'@id': `${siteUrl}/#advogado`, '@type': 'Person', name: 'Weliton Morais', alternateName: 'Weliton de Morais Soares', url: `${siteUrl}/`, jobTitle: 'Advogado previdenciarista', identifier: 'OAB/MA 29.012'};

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
      // No Google o titulo corta perto de 60 caracteres: o nome do advogado so entra se couber
      titulo: `${p.titulo} | Dr. Weliton Morais`.length <= 65 ? `${p.titulo} | Dr. Weliton Morais` : p.titulo,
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
