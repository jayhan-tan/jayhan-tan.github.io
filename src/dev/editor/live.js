/* Live mode for the editor portal: MDX reads like the page, and the lines under the cursor show
   their source. Markdown marks are hidden, headings and emphasis are styled, the frontmatter,
   imports and figures fold into cards, and the essay components show as labels, margin notes and
   note markers. Everything is recomputed per change; posts are short enough for that. */
import { EditorView, Decoration, WidgetType } from '@codemirror/view';
import { StateField } from '@codemirror/state';

class Widget extends WidgetType {
  constructor(key, render) {
    super();
    this.key = key;
    this.render = render;
  }
  eq(other) {
    return other.key === this.key;
  }
  toDOM(view) {
    return this.render(view);
  }
  ignoreEvent() {
    return true;
  }
}

const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
};

const onPress = (node, fn) =>
  node.addEventListener('mousedown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    fn(e);
  });

const reveal = (view, pos) => {
  view.dispatch({ selection: { anchor: pos } });
  view.focus();
};

const hide = Decoration.replace({});
const lineClass = (cls) => Decoration.line({ class: cls });
const mark = (cls) => Decoration.mark({ class: cls });

const attr = (tag, name) => tag.match(new RegExp(`\\b${name}=(?:"([^"]*)"|\\{([^}]*)\\})`))?.slice(1).find((v) => v != null);

function build(state, ctx) {
  const doc = state.doc;
  const out = [];
  const add = (from, to, deco) => out.push(deco.range(from, to));
  const sel = state.selection.ranges;
  const touched = (from, to) => sel.some((r) => r.from <= to && r.to >= from);
  const skip = [];
  const skipped = (pos) => skip.some(([a, b]) => pos >= a && pos <= b);

  /* Frontmatter */
  if (doc.lines > 1 && doc.line(1).text === '---') {
    let end = 2;
    while (end <= doc.lines && doc.line(end).text !== '---') end++;
    if (end <= doc.lines) {
      const from = 0;
      const to = doc.line(end).to;
      skip.push([from, to]);
      const text = doc.sliceString(from, to);
      const field = (k) => text.match(new RegExp(`^${k}:\\s*(.+)$`, 'm'))?.[1]?.replace(/^(['"])(.*)\1$/, '$2') || '';
      if (!touched(from, to)) {
        const title = field('title');
        const draft = field('draft') === 'true';
        const meta = [field('date'), draft ? 'Draft' : '', 'Click to edit the frontmatter'].filter(Boolean).join('. ');
        add(
          from,
          to,
          Decoration.replace({
            block: true,
            widget: new Widget(`front:${text}`, (view) => {
              const box = el('div', 'cm-live-front');
              box.append(el('b', null, title || 'Untitled'), el('span', null, meta));
              onPress(box, () => reveal(view, doc.line(2).from));
              return box;
            }),
          }),
        );
      } else {
        for (let i = 1; i <= end; i++) add(doc.line(i).from, doc.line(i).from, lineClass('cm-live-raw'));
      }
    }
  }

  /* Imports right after the frontmatter */
  {
    let first = 0;
    let last = 0;
    for (let i = 1; i <= doc.lines; i++) {
      const line = doc.line(i);
      if (skipped(line.from)) continue;
      if (/^import\s/.test(line.text)) {
        first ||= i;
        last = i;
      } else if (first && line.text.trim()) break;
      else if (!first && line.text.trim()) break;
    }
    if (first) {
      const from = doc.line(first).from;
      const to = doc.line(last).to;
      skip.push([from, to]);
      if (!touched(from, to)) {
        const n = last - first + 1;
        add(
          from,
          to,
          Decoration.replace({
            block: true,
            widget: new Widget(`imports:${n}`, (view) => {
              const d = el('div', 'cm-live-imports', `${n} import${n > 1 ? 's' : ''}`);
              onPress(d, () => reveal(view, from));
              return d;
            }),
          }),
        );
      } else {
        for (let i = first; i <= last; i++) add(doc.line(i).from, doc.line(i).from, lineClass('cm-live-raw'));
      }
    }
  }

  /* Figures fold into a card */
  const text = doc.toString();
  for (const m of text.matchAll(/^<Figure\b[\s\S]*?^<\/Figure>/gm)) {
    const from = m.index;
    const to = from + m[0].length;
    if (skipped(from)) continue;
    skip.push([from, to]);
    if (touched(from, to)) {
      for (let p = doc.lineAt(from).number; p <= doc.lineAt(to).number; p++) add(doc.line(p).from, doc.line(p).from, lineClass('cm-live-raw'));
      continue;
    }
    const src = m[0];
    const n = attr(src, 'n');
    const caption = attr(src, 'caption') || '';
    const diagram = src.match(/^\s*<([A-Z]\w*)\s*\/>/m)?.[1];
    add(
      from,
      to,
      Decoration.replace({
        block: true,
        widget: new Widget(`fig:${src}`, (view) => {
          const card = el('div', 'cm-live-card');
          const label = el('span');
          label.append(el('b', null, `Fig. ${n ?? ''}`), document.createTextNode(` ${diagram || 'No diagram'}. ${caption}`));
          const edit = el('button', null, 'Edit figure');
          onPress(edit, () => reveal(view, doc.line(doc.lineAt(from).number + 1).from));
          card.append(label, el('span', 'sp'), edit);
          if (diagram) {
            const open = el('button', null, 'Open diagram');
            onPress(open, () => ctx.openFile(`src/content/diagrams/${diagram}.astro`));
            card.append(open);
          }
          return card;
        }),
      }),
    );
  }

  /* Line by line */
  let inBlock = false;
  let inFence = false;
  for (let i = 1; i <= doc.lines; i++) {
    const line = doc.line(i);
    if (skipped(line.from)) continue;
    const t = line.text;
    const active = touched(line.from, line.to);
    const trimmed = t.trim();

    if (/^```/.test(trimmed)) {
      inFence = !inFence;
      add(line.from, line.from, lineClass('cm-live-raw'));
      continue;
    }
    if (inFence) {
      add(line.from, line.from, lineClass('cm-live-raw'));
      continue;
    }

    /* A line holding only a component tag */
    const tagOnly = trimmed.match(/^<(\/?)([A-Z]\w*)([^>]*)>$/);
    if (tagOnly && !/\/>$/.test(trimmed)) {
      const [, closing, name, rest] = tagOnly;
      if (name === 'Block') inBlock = !closing;
      if (active) {
        add(line.from, line.from, lineClass('cm-live-raw'));
        continue;
      }
      const label = closing ? `End of ${name === 'Block' ? 'paragraph group' : name.toLowerCase()}` : name === 'Block' ? 'Paragraph group with margin notes' : name === 'Table' ? `Table. ${attr(rest, 'caption') || ''}` : name;
      add(
        line.from,
        line.to,
        Decoration.replace({
          widget: new Widget(`tag:${t}`, (view) => {
            const s = el('span', 'cm-live-tag', label);
            onPress(s, () => reveal(view, line.from));
            return s;
          }),
        }),
      );
      continue;
    }

    if (/^\s*\|/.test(t)) {
      add(line.from, line.from, lineClass('cm-live-raw'));
      continue;
    }

    const isNote = /^\s*<Note\b/.test(t);
    if (isNote) add(line.from, line.from, lineClass('cm-live-note'));
    else if (inBlock && trimmed) add(line.from, line.from, lineClass('cm-live-block'));

    /* Headings */
    const h = t.match(/^(#{1,6})\s+/);
    if (h) {
      add(line.from, line.from, lineClass(`cm-live-h${Math.min(h[1].length, 3)}`));
      if (!active) add(line.from, line.from + h[0].length, hide);
    }

    if (active) continue;

    /* Images on their own line */
    const img = trimmed.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
    if (img) {
      const url = /^(https?:)?\//.test(img[2]) ? img[2] : new URL(img[2], `${location.origin}/${ctx.path}`).pathname;
      add(
        line.from,
        line.to,
        Decoration.replace({
          widget: new Widget(`img:${t}`, (view) => {
            const im = el('img', 'cm-live-img');
            im.src = url;
            im.alt = img[1];
            onPress(im, () => reveal(view, line.from));
            return im;
          }),
        }),
      );
      continue;
    }

    inline(line, add);
  }

  return Decoration.set(out, true);
}

/* Inline Markdown and inline components on a line the cursor is not on. */
function inline(line, add) {
  const t = line.text;
  const at = line.from;
  const taken = [];
  const free = (a, b) => !taken.some(([x, y]) => a < y && b > x);
  const take = (a, b) => taken.push([a, b]);

  for (const m of t.matchAll(/`([^`]+)`/g)) {
    const a = m.index;
    const b = a + m[0].length;
    take(a, b);
    add(at + a, at + a + 1, hide);
    add(at + a + 1, at + b - 1, mark('cm-live-code'));
    add(at + b - 1, at + b, hide);
  }

  for (const m of t.matchAll(/<Ref\s+n="(\d+)"\s*\/>/g)) {
    const a = m.index;
    const b = a + m[0].length;
    if (!free(a, b)) continue;
    take(a, b);
    add(at + a, at + b, Decoration.replace({ widget: new Widget(`ref:${m[1]}`, () => el('span', 'cm-live-ref', m[1])) }));
  }

  for (const m of t.matchAll(/<Note\s+n="(\d+)"[^>]*>/g)) {
    const a = m.index;
    const b = a + m[0].length;
    take(a, b);
    add(at + a, at + b, Decoration.replace({ widget: new Widget(`note:${m[1]}`, () => el('span', 'cm-live-noteno', m[1])) }));
  }

  for (const m of t.matchAll(/<Anchor\b[^>]*>([\s\S]*?)<\/Anchor>/g)) {
    const a = m.index;
    const open = m[0].indexOf('>') + 1;
    const close = m[0].length - '</Anchor>'.length;
    take(a, a + open);
    take(a + close, a + m[0].length);
    add(at + a, at + a + open, hide);
    add(at + a + open, at + a + close, mark('cm-live-anchor'));
    add(at + a + close, at + a + m[0].length, hide);
  }

  for (const m of t.matchAll(/<\/?[A-Z]\w*[^>]*>/g)) {
    const a = m.index;
    const b = a + m[0].length;
    if (!free(a, b)) continue;
    take(a, b);
    add(at + a, at + b, hide);
  }

  for (const m of t.matchAll(/\[([^\]]+)\]\(([^)\s]+)\)/g)) {
    const a = m.index;
    const b = a + m[0].length;
    if (!free(a, b) || t[a - 1] === '!') continue;
    take(a, b);
    const textEnd = a + 1 + m[1].length;
    add(at + a, at + a + 1, hide);
    add(at + a + 1, at + textEnd, mark('cm-live-link'));
    add(at + textEnd, at + b, hide);
  }

  for (const [re, cls, w] of [
    [/\*\*(?=\S)([^*]+?)\*\*/g, 'cm-live-strong', 2],
    [/(?<![*\w])\*(?=\S)([^*]+?)\*(?!\*)/g, 'cm-live-em', 1],
    [/(?<![_\w])_(?=\S)([^_]+?)_(?![_\w])/g, 'cm-live-em', 1],
  ]) {
    for (const m of t.matchAll(re)) {
      const a = m.index;
      const b = a + m[0].length;
      if (!free(a, a + w) || !free(b - w, b)) continue;
      take(a, a + w);
      take(b - w, b);
      add(at + a, at + a + w, hide);
      add(at + a + w, at + b - w, mark(cls));
      add(at + b - w, at + b, hide);
    }
  }
}

/* Source mode: the Markdown parser reads YAML frontmatter as a heading; mark those lines so
   they render as plain text. */
export const frontmatterLines = StateField.define({
  create: (state) => fmDecos(state),
  update: (deco, tr) => (tr.docChanged ? fmDecos(tr.state) : deco),
  provide: (f) => EditorView.decorations.from(f),
});

function fmDecos(state) {
  const doc = state.doc;
  if (doc.lines < 2 || doc.line(1).text !== '---') return Decoration.none;
  const out = [];
  for (let i = 1; i <= doc.lines; i++) {
    out.push(lineClass('cm-fm').range(doc.line(i).from));
    if (i > 1 && doc.line(i).text === '---') break;
  }
  return Decoration.set(out);
}

export function livePreview(ctx) {
  const field = StateField.define({
    create: (state) => build(state, ctx),
    update: (deco, tr) => (tr.docChanged || tr.selection ? build(tr.state, ctx) : deco),
    provide: (f) => EditorView.decorations.from(f),
  });
  return [field];
}
