import tailwindcss from '@tailwindcss/vite';
import {resolve} from 'node:path';
import {defineConfig} from 'vite';

// No GitHub Pages o site fica em https://weliton22-bit.github.io/site-weliton-morais/
// Para dominio proprio, rode o build com BASE_PATH=/ (ou ajuste o workflow).
const base = process.env.BASE_PATH ?? '/';
// Endereco publico (sem barra no fim), usado em canonical, og:url e dados estruturados.
process.env.VITE_SITE_URL ??= 'https://weliton22-bit.github.io/site-weliton-morais';

export default defineConfig({
  base,
  plugins: [
    tailwindcss(),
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
