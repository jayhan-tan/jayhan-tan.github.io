/* Dev only: Alt+click anything on a page to open its source, and the editor portal at /_editor.
   An mdast plugin for Sätteri (Astro's Markdown processor) stamps each MDX block with
   data-src="<file>:<line>"; a figure also gets data-src-diagram pointing at its diagram
   component. The client script sends the click to Vite's /__open-in-editor. Hero items resolve
   to their entry in hero-items.json through /__source-hero. Nothing here runs in `astro build`. */
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { satteri } from '@astrojs/markdown-satteri';
import { editorApi } from './editor-api.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '../..');
const EDITOR_DEPS = ['@codemirror/view', '@codemirror/state', '@codemirror/commands', '@codemirror/autocomplete','@codemirror/lang-markdown', '@codemirror/language', '@lezer/highlight', 'lucide'];
const HERO_JSON = resolve(HERE, '../data/hero-items.json');
const CLIENT = resolve(HERE, 'source-link-client.js').replace(/\\/g, '/');

const toPosix = (p) => p.replace(/\\/g, '/');
const fileOf = (ctx) => (ctx.fileURL ? toPosix(fileURLToPath(ctx.fileURL)) : null);

function stamp(node, ctx) {
  const file = fileOf(ctx);
  const line = node.position?.start.line;
  if (!file || !line) return;
  const data = node.data || {};
  ctx.setField(node, 'data', { ...data, hProperties: { ...data.hProperties, 'data-src': `${file}:${line}` } });
}

const sourceLines = {
  name: 'source-lines',
  options: { position: true },
  before(_root, ctx) {
    const file = fileOf(ctx);
    if (!file) return;
    const imports = {};
    for (const m of ctx.source.matchAll(/^import\s+(\w+)\s+from\s+['"]([^'"]+\.astro)['"]/gm)) {
      imports[m[1]] = toPosix(resolve(dirname(file), m[2]));
    }
    ctx.data.sourceLinkImports = imports;
  },
  paragraph: stamp,
  heading: stamp,
  list: stamp,
  listItem: stamp,
  blockquote: stamp,
  code: stamp,
  table: stamp,
  tableRow: stamp,
  mdxJsxFlowElement(node, ctx) {
    const file = fileOf(ctx);
    const line = node.position?.start.line;
    if (file && line) ctx.setAttribute(node, 'data-src', `${file}:${line}`);
    if (node.name !== 'Figure') return;
    const imports = ctx.data.sourceLinkImports || {};
    const child = (node.children || []).find((c) => c.type === 'mdxJsxFlowElement' && imports[c.name]);
    if (child) ctx.setAttribute(node, 'data-src-diagram', `${imports[child.name]}:1`);
  },
};

function heroLine(key) {
  const text = readFileSync(HERO_JSON, 'utf8');
  const item = JSON.parse(text).find((it) => it.id === key || it.name === key);
  if (!item) return null;
  const i = text.split('\n').findIndex((l) => new RegExp(`"id":\\s*"${item.id}"`).test(l));
  return i < 0 ? 1 : i + 1;
}

export default function sourceLink() {
  return {
    name: 'source-link',
    hooks: {
      'astro:config:setup': ({ command, updateConfig, injectScript }) => {
        if (command !== 'dev') return;
        updateConfig({
          markdown: { processor: satteri({ mdastPlugins: [sourceLines] }) },
          vite: { optimizeDeps: { include: EDITOR_DEPS } },
        });
        injectScript('page', `import ${JSON.stringify(CLIENT)};`);
      },
      'astro:server:setup': ({ server }) => {
        server.middlewares.use('/__editor/api', editorApi(ROOT));
        server.middlewares.use((req, res, next) => {
          if (!/^\/_editor\/?(\?|$)/.test(req.url)) return next();
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(readFileSync(resolve(HERE, 'editor/editor.html')));
        });
        server.middlewares.use('/__source-hero', (req, res) => {
          const key = new URL(req.url, 'http://x').searchParams.get('key') || '';
          const line = heroLine(key);
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(line ? { file: `${toPosix(HERO_JSON)}:${line}` } : {}));
        });
      },
    },
  };
}
