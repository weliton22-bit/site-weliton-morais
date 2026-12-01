import tailwindcss from '@tailwindcss/vite';
import {resolve} from 'node:path';
import {defineConfig} from 'vite';

// Na Vercel o site fica na raiz do dominio (BASE_PATH "/", o padrao).
// No GitHub Pages o workflow usa BASE_PATH=/site-weliton-morais/.
const base = process.env.BASE_PATH ?? '/';
// Endereco publico (sem barra no fim), usado em canonical, og:url, dados estruturados, sitemap e robots.
// Ordem: VITE_SITE_URL definido a mao > endereco de producao da Vercel (variavel automatica) > GitHub Pages.
process.env.VITE_SITE_URL ??= process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : 'https://weliton22-bit.github.io/site-weliton-morais';
const siteUrl = process.env.VITE_SITE_URL.replace(/\/$/, '');
const paginasPublicas = ['/', '/salario-maternidade/', '/politica-de-privacidade/'];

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
      },
    },
  },
});
