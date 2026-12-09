import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import sourceLink from './src/dev/source-link.mjs';

export default defineConfig({
  site: 'https://jayhan-tan.github.io',
  base: '/',
  trailingSlash: 'ignore',
  integrations: [sourceLink(), mdx(), sitemap()],
  vite: { plugins: [tailwindcss()] },
});
