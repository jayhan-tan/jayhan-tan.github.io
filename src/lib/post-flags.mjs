/* Reads a post's draft and unlisted flags straight from its frontmatter, for code that runs
   outside the content collection: the sitemap filter in astro.config.mjs and the hero items. */
import fs from 'node:fs';
import path from 'node:path';

const DIR = path.join(process.cwd(), 'src/content/writing');

function frontmatter(slug) {
  const file = path.join(DIR, `${slug}.mdx`);
  if (!fs.existsSync(file)) return '';
  return fs.readFileSync(file, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
}

export function postFlag(slug, flag) {
  return new RegExp(`^${flag}:\\s*true\\s*$`, 'm').test(frontmatter(slug));
}

/* The slugs of posts that have a page but are kept out of every listing. */
export function unlistedSlugs() {
  if (!fs.existsSync(DIR)) return [];
  return fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith('.mdx'))
    .map((f) => f.slice(0, -4))
    .filter((slug) => postFlag(slug, 'unlisted'));
}
