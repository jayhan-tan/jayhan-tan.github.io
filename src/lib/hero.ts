/* Build-time helpers for the hero: item data, inlined icons and the scripting-off scatter. */
import fs from 'node:fs';
import path from 'node:path';
import items from '../data/hero-items.json';

export type HeroItem = {
  id: string;
  kind: 'tech' | 'experience' | 'personal' | 'writing';
  name: string;
  sentence: string;
  points?: string[];
  target: { type: 'project' | 'post' | 'anchor' | 'none'; href?: string; label?: string };
  icon: { pack: string; name?: string; file?: string };
};

/* A post's item stays in hero-items.json while the post is a draft, and is left out of the hero
   until the post is published. */
function isDraftPost(href?: string) {
  const slug = href?.match(/^\/writing\/([^/]+)\/$/)?.[1];
  const file = slug && path.join(process.cwd(), 'src/content/writing', `${slug}.mdx`);
  if (!file || !fs.existsSync(file)) return false;
  const front = fs.readFileSync(file, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
  return /^draft:\s*true\s*$/m.test(front);
}

export const HERO_ITEMS = (items as HeroItem[]).filter((i) => !(i.target.type === 'post' && isDraftPost(i.target.href)));

export const KIND_LABEL: Record<string, string> = {
  tech: 'Technology',
  experience: 'Experience',
  personal: 'Personal',
  writing: 'Writing',
};

const ROOT = process.cwd();
const MODULES = path.join(ROOT, 'node_modules');
const PUBLIC = path.join(ROOT, 'public');

/* Simple Icons are drawn in each brand's own colour (soft black for the Model Context Protocol). */
const SI_HEX: Record<string, string> = {
  telegram: '#26A5E4',
  modelcontextprotocol: '#141413',
  pydantic: '#E92063',
  tailscale: '#242424',
};

let fluent: { icons: Record<string, { body: string }> } | null = null;

function cleanSvg(text: string): string {
  let t = text.replace(/<\?xml[^>]*\?>/g, '').replace(/<title>[\s\S]*?<\/title>/g, '').trim();
  const headEnd = t.indexOf('>') + 1;
  const head = t.slice(0, headEnd).replace(/\s(width|height|role)="[^"]*"/g, '');
  return head + t.slice(headEnd);
}

/* The icon as inline markup: Fluent Emoji Flat, Devicon, Simple Icons, or an own file in public/hero/icons. */
export function iconMarkup(item: HeroItem): string {
  const ic = item.icon;
  if (ic.pack === 'fluent-emoji-flat') {
    fluent ??= JSON.parse(fs.readFileSync(path.join(MODULES, '@iconify-json/fluent-emoji-flat/icons.json'), 'utf8'));
    const body = fluent!.icons[ic.name!]?.body;
    if (!body) throw new Error(`Fluent Emoji Flat has no icon "${ic.name}" (item ${item.id})`);
    return `<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">${body}</svg>`;
  }
  if (ic.pack === 'devicon') {
    const folder = ic.name!.split('-')[0];
    const svg = cleanSvg(fs.readFileSync(path.join(MODULES, 'devicon/icons', folder, `${ic.name}.svg`), 'utf8'));
    return svg.replace('<svg ', '<svg aria-hidden="true" focusable="false" ');
  }
  if (ic.pack === 'simple-icons') {
    const svg = cleanSvg(fs.readFileSync(path.join(MODULES, 'simple-icons/icons', `${ic.name}.svg`), 'utf8'));
    return svg.replace('<svg ', `<svg aria-hidden="true" focusable="false" fill="${SI_HEX[ic.name!] ?? '#141413'}" `);
  }
  if (ic.pack === 'own' && ic.file!.endsWith('.svg')) {
    const svg = cleanSvg(fs.readFileSync(path.join(PUBLIC, ic.file!), 'utf8'));
    return svg.replace('<svg ', '<svg aria-hidden="true" focusable="false" ');
  }
  if (ic.pack === 'own') return `<img src="/${ic.file}" width="40" height="40" alt="" draggable="false">`;
  throw new Error(`Unknown icon pack "${ic.pack}" (item ${item.id})`);
}

/* Ids with a bespoke card folder in public/hero/cards; every other item uses the default card. */
export function bespokeCards(): string[] {
  const dir = path.join(PUBLIC, 'hero/cards');
  return HERO_ITEMS.map((i) => i.id).filter((id) => fs.existsSync(path.join(dir, id, 'card.js')));
}

/* Strip layout, mirrored from src/hero/sea.js (desktop): rows, phases and jitter. */
const ROWS = 6;
const PHASE = [0, 0.5, 0.33, 0.83, 0.67, 0.17];
const STRIP = 1.6;
const MARGIN = 60;
const TOP = 56;
const BOTTOM = 52;

function fracHash(i: number, salt: number): number {
  const v = Math.sin((i + 1) * 12.9898 + salt * 78.233) * 43758.5453;
  return v - Math.floor(v);
}

export type Placed = { item: HeroItem; tier: 'near' | 'mid'; style: string; shown: boolean };

/* A static scatter for scripting-off, at a 1440x900 viewport: field 965 wide, about 610 tall. */
export function scatter(): Placed[] {
  const W = 965;
  const H = 610;
  const S = STRIP * 1440;
  const step = (H - TOP - BOTTOM) / (ROWS - 1);
  const n = HERO_ITEMS.length;
  const perRow = new Array(ROWS).fill(0);
  for (let i = 0; i < n; i++) perRow[i % ROWS]++;
  const lay = HERO_ITEMS.map((_, i) => {
    const row = i % ROWS;
    const k = Math.floor(i / ROWS);
    const u = (k + PHASE[row % PHASE.length]) / perRow[row] + (fracHash(i, 1) - 0.5) * 0.04;
    return { row, u: ((u % 1) + 1) % 1, jy: fracHash(i, 2) - 0.5 };
  });
  const pos = (l: { row: number; u: number; jy: number }, off: number) => {
    const par = l.row % 2 ? 0.8 : 1.0;
    const x = ((((l.u * S - off * par) % S) + S) % S) - MARGIN;
    const y = TOP + l.row * step + l.jy * 14;
    const clear = 0.42 * W < x && x < W - 40 && !(370 < x && x < 810 && y > 190);
    return { x, y, clear };
  };
  let bestOff = 0;
  let bestScore = -1;
  for (let o = 0; o < S; o += 12) {
    const score = lay.reduce((a, l) => a + (pos(l, o).clear ? 1 : 0), 0);
    if (score > bestScore) { bestScore = score; bestOff = o; }
  }
  return HERO_ITEMS.map((item, i) => {
    const { x, y, clear } = pos(lay[i], bestOff);
    return {
      item,
      tier: lay[i].row % 2 ? 'mid' : 'near',
      style: `--sx:${((x / W) * 100).toFixed(2)}%;--sy:${((y / H) * 100).toFixed(2)}%`,
      shown: clear,
    };
  });
}
