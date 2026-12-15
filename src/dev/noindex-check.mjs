/* Fails the build if any built page lacks the robots noindex meta, so the site stays out of search results. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const META = /<meta name="robots" content="noindex, nofollow">/;

function htmlFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return htmlFiles(p);
    return e.name.endsWith('.html') ? [p] : [];
  });
}

export default function noindexCheck() {
  return {
    name: 'noindex-check',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        const pages = htmlFiles(root);
        const missing = pages.filter((f) => !META.test(fs.readFileSync(f, 'utf8')));
        if (missing.length) {
          throw new Error(`Pages without the robots noindex meta:\n${missing.map((f) => path.relative(root, f)).join('\n')}`);
        }
        logger.info(`${pages.length} pages carry the robots noindex meta.`);
      },
    },
  };
}
