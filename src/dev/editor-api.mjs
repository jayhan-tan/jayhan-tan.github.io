/* Dev only: the file API behind the editor portal at /_editor. Reads and writes files under
   src/content and src/data, creates posts, publishes them with their hero item, renames a
   post's URL with its references, saves images and commits content changes. */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, join, relative, resolve, sep } from 'node:path';

const EDITABLE = ['src/content', 'src/data'];
const toPosix = (p) => p.split(sep).join('/');

export function editorApi(root) {
  const abs = (rel) => {
    const p = resolve(root, rel);
    const ok = EDITABLE.some((dir) => p.startsWith(resolve(root, dir) + sep));
    if (!ok) throw new HttpError(403, `Not an editable path: ${rel}`);
    return p;
  };
  const read = (rel) => readFileSync(abs(rel), 'utf8');
  const write = (rel, text) => writeFileSync(abs(rel), text);

  const routes = {
    'GET tree': () => tree(root),
    'GET file': ({ query }) => ({ path: query.path, text: read(query.path) }),
    'PUT file': ({ query, body }) => {
      write(query.path, body.toString('utf8'));
      return { ok: true };
    },
    'GET diagrams': () =>
      readdirSync(join(root, 'src/content/diagrams'))
        .filter((f) => f.endsWith('.astro'))
        .map((f) => basename(f, '.astro')),
    'POST new': ({ json }) => newPost(root, write, json),
    'POST draft': ({ json }) => setDraft(root, read, write, json),
    'POST rename': ({ json }) => renamePost(root, abs, json),
    'POST image': ({ query, body }) => saveImage(root, abs, query, body),
    'GET git': () => ({ changed: changedFiles(root) }),
    'POST commit': ({ json }) => commit(root, json),
  };

  return async (req, res) => {
    const url = new URL(req.url, 'http://x');
    const key = `${req.method} ${url.pathname.replace(/^\/+/, '')}`;
    const handler = routes[key];
    res.setHeader('Content-Type', 'application/json');
    if (!handler) {
      res.statusCode = 404;
      return res.end(JSON.stringify({ error: `No route ${key}` }));
    }
    try {
      const body = await readBody(req);
      const json = req.headers['content-type']?.includes('json') && body.length ? JSON.parse(body.toString('utf8')) : {};
      const result = await handler({ query: Object.fromEntries(url.searchParams), body, json });
      res.end(JSON.stringify(result));
    } catch (err) {
      res.statusCode = err.status || 500;
      res.end(JSON.stringify({ error: err.message }));
    }
  };
}

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function readBody(req) {
  return new Promise((ok, fail) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => ok(Buffer.concat(chunks)));
    req.on('error', fail);
  });
}

/* Frontmatter is read with line patterns: every field the portal needs is a one-line scalar. */
function frontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return {};
  const out = {};
  for (const line of m[1].split(/\r?\n/)) {
    const f = line.match(/^(\w+):\s*(.*)$/);
    if (f && f[2] !== '') out[f[1]] = f[2].replace(/^(['"])(.*)\1$/, '$2');
  }
  return out;
}

function tree(root) {
  const list = (dir, section) =>
    readdirSync(join(root, dir))
      .filter((f) => f.endsWith('.mdx'))
      .map((f) => {
        const path = `${dir}/${f}`;
        const fm = frontmatter(readFileSync(join(root, path), 'utf8'));
        const slug = basename(f, '.mdx');
        return {
          path,
          slug,
          title: fm.title || slug,
          draft: fm.draft === 'true',
          date: fm.date || null,
          order: fm.order ? Number(fm.order) : null,
          url: section === 'home' ? '/' : `/${section}/${slug}/`,
        };
      });
  return {
    root: toPosix(root),
    diagrams: readdirSync(join(root, 'src/content/diagrams'))
      .filter((f) => f.endsWith('.astro'))
      .map((f) => ({ path: `src/content/diagrams/${f}`, title: basename(f, '.astro'), url: null })),
    writing: list('src/content/writing', 'writing').sort((a, b) => (b.date || '').localeCompare(a.date || '')),
    projects: list('src/content/projects', 'projects').sort((a, b) => a.order - b.order),
    home: list('src/content/home', 'home'),
    data: [{ path: 'src/data/hero-items.json', title: 'Hero items', url: '/' }],
  };
}

export function slugify(title) {
  return title
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/, '');
}

const yamlString = (s) => (/[:#'"\n]|^\s|\s$/.test(s) ? JSON.stringify(s) : s);

function newPost(root, write, { title, summary }) {
  title = (title || '').trim();
  summary = (summary || '').trim();
  if (!title) throw new HttpError(400, 'Enter a title.');
  if (!summary) throw new HttpError(400, 'Enter a one-sentence summary.');
  const slug = slugify(title);
  if (!slug) throw new HttpError(400, 'The title needs at least one letter or number.');
  const path = `src/content/writing/${slug}.mdx`;
  if (existsSync(join(root, path))) throw new HttpError(409, `A post at /writing/${slug}/ already exists.`);
  const d = new Date();
  const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  write(
    path,
    `---\ntitle: ${yamlString(title)}\ndate: ${today}\nsummary: ${yamlString(summary)}\ndescription: ${yamlString(summary)}\ndraft: true\n---\n\nThe first paragraph.\n`,
  );
  return { path, slug, url: `/writing/${slug}/` };
}

/* Hero items: one object per line in a JSON array, so edits keep the file's diff small. */
const HERO = 'src/data/hero-items.json';

function heroLines(root) {
  const text = readFileSync(join(root, HERO), 'utf8');
  const eol = text.includes('\r\n') ? '\r\n' : '\n';
  return { lines: text.split(/\r?\n/), eol };
}

function addHeroItem(root, post) {
  const { lines, eol } = heroLines(root);
  const href = `/writing/${post.slug}/`;
  if (lines.some((l) => l.includes(`"href":"${href}"`))) return false;
  const item = {
    id: `post-${post.slug}`.slice(0, 48).replace(/-+$/, ''),
    kind: 'writing',
    name: post.title,
    sentence: post.summary,
    target: { type: 'post', href, label: 'Read the post' },
    icon: { pack: 'fluent-emoji-flat', name: 'memo' },
  };
  const close = lines.lastIndexOf(']');
  const last = close - 1;
  if (!lines[last].trimEnd().endsWith(',')) lines[last] = `${lines[last].trimEnd()},`;
  lines.splice(close, 0, ` ${JSON.stringify(item)}`);
  writeFileSync(join(root, HERO), lines.join(eol));
  return true;
}

function removeHeroItem(root, slug) {
  const { lines, eol } = heroLines(root);
  const href = `"href":"/writing/${slug}/"`;
  const i = lines.findIndex((l) => l.includes(href));
  if (i < 0) return false;
  lines.splice(i, 1);
  const close = lines.lastIndexOf(']');
  lines[close - 1] = lines[close - 1].trimEnd().replace(/,$/, '');
  writeFileSync(join(root, HERO), lines.join(eol));
  return true;
}

function setDraft(root, read, write, { path, draft }) {
  if (!path.startsWith('src/content/writing/')) throw new HttpError(400, 'Only posts have a draft state.');
  const text = read(path);
  const m = text.match(/^---\r?\n[\s\S]*?\r?\n---/);
  if (!m) throw new HttpError(400, 'The file has no frontmatter.');
  const eol = text.includes('\r\n') ? '\r\n' : '\n';
  let head = m[0];
  head = /^draft:/m.test(head)
    ? head.replace(/^draft:.*$/m, `draft: ${draft}`)
    : head.replace(/\r?\n---$/, `${eol}draft: ${draft}${eol}---`);
  write(path, head + text.slice(m[0].length));
  const fm = frontmatter(head);
  const slug = basename(path, '.mdx');
  const hero = draft ? removeHeroItem(root, slug) : addHeroItem(root, { slug, title: fm.title, summary: fm.summary });
  return { draft, heroChanged: hero };
}

function filesUnder(dir, exts) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...filesUnder(p, exts));
    else if (exts.includes(extname(entry.name))) out.push(p);
  }
  return out;
}

function renamePost(root, abs, { path, slug }) {
  const m = path.match(/^src\/content\/(writing|projects)\/([^/]+)\.mdx$/);
  if (!m) throw new HttpError(400, 'Only posts and project pages have a URL to change.');
  const [, section, old] = m;
  slug = slugify(slug || '');
  if (!slug) throw new HttpError(400, 'Enter a new URL name.');
  if (slug === old) return { path, changed: [] };
  const next = `src/content/${section}/${slug}.mdx`;
  if (existsSync(join(root, next))) throw new HttpError(409, `/${section}/${slug}/ is already taken.`);
  renameSync(abs(path), abs(next));
  const from = `/${section}/${old}/`;
  const to = `/${section}/${slug}/`;
  const changed = [];
  for (const file of filesUnder(join(root, 'src'), ['.mdx', '.json', '.astro', '.ts', '.js'])) {
    const text = readFileSync(file, 'utf8');
    if (!text.includes(from)) continue;
    writeFileSync(file, text.split(from).join(to));
    changed.push(toPosix(relative(root, file)));
  }
  return { path: next, url: to, changed };
}

function saveImage(root, abs, { for: forPath, name }, body) {
  if (!forPath || !name) throw new HttpError(400, 'An image needs a file to belong to and a name.');
  if (!body.length) throw new HttpError(400, 'The image is empty.');
  const ext = extname(name).toLowerCase();
  if (!['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg'].includes(ext)) throw new HttpError(400, `Images must be PNG, JPEG, WebP, GIF or SVG, not ${ext || 'that type'}.`);
  const dir = join(dirname(abs(forPath)), 'images');
  mkdirSync(dir, { recursive: true });
  const stem = `${basename(forPath, '.mdx')}-${slugify(basename(name, ext)) || 'image'}`;
  let file = `${stem}${ext}`;
  for (let n = 2; existsSync(join(dir, file)); n++) file = `${stem}-${n}${ext}`;
  writeFileSync(join(dir, file), body);
  return { src: `./images/${file}`, alt: basename(name, ext).replace(/[-_]+/g, ' ') };
}

function git(root, args) {
  return execFileSync('git', args, { cwd: root, encoding: 'utf8' });
}

function changedFiles(root) {
  return git(root, ['status', '--porcelain', '--untracked-files=all', '--', ...EDITABLE])
    .split('\n')
    .filter(Boolean)
    .map((l) => ({ status: l.slice(0, 2).trim(), path: l.slice(3).replace(/^"|"$/g, '').split(' -> ').pop() }));
}

function commit(root, { message }) {
  message = (message || '').trim();
  if (!message) throw new HttpError(400, 'Enter a commit message.');
  const changed = changedFiles(root);
  if (!changed.length) throw new HttpError(400, 'There are no content changes to commit.');
  const paths = changed.map((c) => c.path);
  git(root, ['add', '-A', '--', ...paths]);
  git(root, ['commit', '-q', '-m', message, '--', ...paths]);
  return { committed: paths, head: git(root, ['log', '--oneline', '-1']).trim() };
}
