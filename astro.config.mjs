// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { SITE } from './src/data/site';

// https://astro.build/config
export default defineConfig({
  site: SITE.url,
  // GitHub Pages serves /work/index.html, so every internal link ends with a slash
  // and avoids a redirect.
  trailingSlash: 'always',
  // Keep Astro's HTML-aware whitespace handling: spaces between inline elements stay.
  compressHTML: true,
  vite: {
    plugins: [tailwindcss()],
  },
});
