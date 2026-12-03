import tailwindcss from '@tailwindcss/vite';
import {resolve} from 'node:path';
import {defineConfig} from 'vite';
import {gerarBlog} from './scripts/blog.mjs';
import {gerarBeneficios} from './scripts/beneficios.mjs';

// Na Vercel o site fica na raiz do dominio (BASE_PATH "/", o padrao).
// No GitHub Pages o workflow usa BASE_PATH=/site-weliton-morais/.
const base = process.env.BASE_PATH ?? '/';
// Endereco publico (sem barra no fim), usado em canonical, og:url, dados estruturados, sitemap e robots.
// Ordem: VITE_SITE_URL definido a mao > endereco de producao da Vercel (variavel automatica) > GitHub Pages.
process.env.VITE_SITE_URL ??= process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : 'https://weliton22-bit.github.io/site-weliton-morais';
const siteUrl = process.env.VITE_SITE_URL.replace(/\/$/, '');

// Blog: os textos de conteudo/blog/*.md viram paginas em blog/ (pasta gerada, fora do Git).
// Rascunhos so aparecem nas previas da Vercel (ou com BLOG_RASCUNHOS=1), para o advogado aprovar;
// no site oficial nunca. Depois de editar um texto, reinicie o "npm run dev".
const incluirRascunhos = process.env.VERCEL_ENV === 'preview' || process.env.BLOG_RASCUNHOS === '1';
const postsBlog = gerarBlog({origem: 'conteudo/blog', destino: 'blog', siteUrl, incluirRascunhos});
const entradasBlog = Object.fromEntries([
  ['blog', resolve(import.meta.dirname, 'blog/index.html')],
  ...postsBlog.map((p) => [`blog-${p.slug}`, resolve(import.meta.dirname, `blog/${p.slug}/index.html`)]),
]);

// Paginas proprias de cada beneficio (/bpc-loas/ ...), geradas do BENEFITS_DATA do index.html
// e de conteudo/seo-beneficios.json. Pastas geradas, fora do Git.
const beneficios = gerarBeneficios({indexHtml: 'index.html', seo: 'conteudo/seo-beneficios.json', raiz: '.', siteUrl});
const entradasBeneficios = Object.fromEntries(beneficios.map((s) => [`beneficio-${s}`, resolve(import.meta.dirname, `${s}/index.html`)]));

const paginasPublicas = [
  '/',
  '/salario-maternidade/',
  ...beneficios.map((s) => `/${s}/`),
  '/politica-de-privacidade/',
  '/blog/',
  ...postsBlog.filter((p) => !p.rascunho).map((p) => `/blog/${p.slug}/`),
];

export default defineConfig({
  base,
  plugins: [
    tailwindcss(),
    {
      // sitemap.xml e robots.txt com o endereco publico de cada hospedagem
      name: 'sitemap-robots',
      apply: 'build',
      generateBundle() {
        const hoje = new Date().toISOString().slice(0, 10);
        const urls = paginasPublicas
          .map((p) => `  <url><loc>${siteUrl}${p}</loc><lastmod>${hoje}</lastmod></url>`)
          .join('\n');
        this.emitFile({
          type: 'asset',
          fileName: 'sitemap.xml',
          source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
        });
        this.emitFile({
          type: 'asset',
          fileName: 'robots.txt',
          source: `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
        });
      },
    },
    {
      // Embute CSS pequeno (pagina de anuncio) direto no HTML: uma requisicao a menos no 4G.
      name: 'inline-small-css',
      apply: 'build',
      enforce: 'post',
      transformIndexHtml: {
        order: 'post',
        handler(html, ctx) {
          if (!ctx.bundle) return html;
          return html.replace(/<link rel="stylesheet"[^>]*href="([^"]+\.css)"[^>]*>/g, (tag, href) => {
            const file = href.slice(base.length);
            const asset = ctx.bundle![file];
            if (!asset || asset.type !== 'asset') return tag;
            const css = String(asset.source);
            return css.length < 20000 ? `<style>${css}</style>` : tag;
          });
        },
      },
    },
  ],
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        salarioMaternidade: resolve(import.meta.dirname, 'salario-maternidade/index.html'),
        politica: resolve(import.meta.dirname, 'politica-de-privacidade/index.html'),
        notFound: resolve(import.meta.dirname, '404.html'),
        ...entradasBlog,
        ...entradasBeneficios,
      },
    },
  },
});
