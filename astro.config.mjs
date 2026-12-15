import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import tailwindcss from '@tailwindcss/vite';
import sourceLink from './src/dev/source-link.mjs';
import noindexCheck from './src/dev/noindex-check.mjs';

export default defineConfig({
  site: 'https://jayhan-tan.github.io',
  base: '/',
  trailingSlash: 'ignore',
  integrations: [sourceLink(), mdx(), noindexCheck()],
  vite: { plugins: [tailwindcss()] },
});
