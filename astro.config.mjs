import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import sourceLink from './src/dev/source-link.mjs';
import { unlistedSlugs } from './src/lib/post-flags.mjs';

/* Unlisted posts are built but kept out of the sitemap. */
const unlisted = unlistedSlugs().map((slug) => `/writing/${slug}/`);
const listed = (page) => !unlisted.some((p) => new URL(page).pathname === p);

export default defineConfig({
  site: 'https://jayhan-tan.github.io',
  base: '/',
  trailingSlash: 'ignore',
  integrations: [sourceLink(), mdx(), sitemap({ filter: listed })],
  vite: { plugins: [tailwindcss()] },
});
