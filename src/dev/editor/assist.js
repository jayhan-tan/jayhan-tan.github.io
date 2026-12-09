/* Typing help for the editor portal: a slash menu on empty lines, component suggestions after
   "<", auto-closing component tags and brackets, Markdown shortcuts, and the check that holds
   autosave while the MDX is half-written. */
import { EditorView, keymap } from '@codemirror/view';
import { autocompletion, closeBrackets, closeBracketsKeymap, completionKeymap } from '@codemirror/autocomplete';

const BLOCK_TAGS = ['Block', 'Table'];

/* "/" at the start of an empty line lists every insert action. */
function slashSource(inserts) {
  return (ctx) => {
    const line = ctx.state.doc.lineAt(ctx.pos);
    const before = line.text.slice(0, ctx.pos - line.from);
    if (!/^\/[\w ]*$/.test(before)) return null;
    return {
      from: line.from,
      filter: true,
      options: inserts.map((it) => ({
        label: `/${it.label.toLowerCase()}`,
        displayLabel: it.label,
        detail: it.hint,
        apply: (view, _c, from, to) => {
          view.dispatch({ changes: { from, to, insert: '' } });
          it.run();
        },
      })),
    };
  };
}

/* "<" followed by a capital letter suggests the site's components. */
function tagSource(components) {
  return (ctx) => {
    const m = ctx.matchBefore(/<[A-Z]?\w*/);
    if (!m || (m.from === m.to && !ctx.explicit)) return null;
    return {
      from: m.from,
      filter: true,
      options: components.map((c) => ({
        label: `<${c.name}`,
        displayLabel: c.name,
        detail: c.hint,
        type: 'type',
        apply: (view, _c, from, to) => {
          view.dispatch({ changes: { from, to, insert: '' } });
          c.run();
        },
      })),
    };
  };
}

/* Typing ">" to finish an opening component tag adds its closing tag. */
const autoCloseTag = EditorView.inputHandler.of((view, from, to, text) => {
  if (!text.endsWith('>') || text.includes('\n') || from !== to) return false;
  const line = view.state.doc.lineAt(from);
  const typed = text.slice(0, -1);
  const before = line.text.slice(0, from - line.from) + typed;
  const m = before.match(/<([A-Z]\w*)(\s[^<>]*)?$/);
  if (!m || before.endsWith('/')) return false;
  const after = view.state.doc.sliceString(from, Math.min(view.state.doc.length, from + 40));
  if (after.startsWith(`</${m[1]}>`)) return false;
  const onOwnLine = before.trimStart().startsWith('<') && BLOCK_TAGS.includes(m[1]);
  const insert = typed + (onOwnLine ? `>\n\n</${m[1]}>` : `></${m[1]}>`);
  const cursor = from + typed.length + (onOwnLine ? 2 : 1);
  view.dispatch({ changes: { from, insert }, selection: { anchor: cursor }, userEvent: 'input.type' });
  return true;
});

function wrap(view, mark) {
  const { from, to } = view.state.selection.main;
  const inner = view.state.sliceDoc(from, to);
  if (inner.startsWith(mark) && inner.endsWith(mark) && inner.length >= mark.length * 2) {
    view.dispatch({ changes: { from, to, insert: inner.slice(mark.length, -mark.length) } });
    return true;
  }
  view.dispatch({
    changes: { from, to, insert: `${mark}${inner}${mark}` },
    selection: { anchor: from + mark.length, head: from + mark.length + inner.length },
  });
  return true;
}

export function assist({ inserts, components, link }) {
  return [
    closeBrackets(),
    autoCloseTag,
    autocompletion({ override: [slashSource(inserts), tagSource(components)], icons: false }),
    keymap.of([
      { key: 'Mod-b', run: (v) => wrap(v, '**') },
      { key: 'Mod-i', run: (v) => wrap(v, '*') },
      { key: 'Mod-k', run: () => (link(), true) },
      ...closeBracketsKeymap,
      ...completionKeymap,
    ]),
  ];
}

/* Why the MDX can't be compiled yet, or null. Autosave waits while this returns a reason, so the
   preview doesn't break mid-edit. */
export function mdxProblem(text) {
  const body = text
    .replace(/^---\r?\n[\s\S]*?\r?\n---/, '')
    .replace(/^```[\s\S]*?^```/gm, '')
    .replace(/`[^`\n]*`/g, '');

  const open = [];
  const tagRe = /<(\/?)([A-Z]\w*)\b((?:[^<>{}]|\{(?:[^{}]|\{[^{}]*\})*\})*?)(\/?)>/g;
  let last = 0;
  let m;
  while ((m = tagRe.exec(body))) {
    const gap = body.slice(last, m.index);
    const stray = gap.match(/<\/?[A-Z]\w*/);
    if (stray) return `unfinished tag ${stray[0]}`;
    last = m.index + m[0].length;
    const [, closing, name, , selfClosing] = m;
    if (selfClosing) continue;
    if (!closing) open.push(name);
    else if (open[open.length - 1] === name) open.pop();
    else return open.length ? `<${open[open.length - 1]}> is closed by </${name}>` : `</${name}> has no opening tag`;
  }
  const rest = body.slice(last).match(/<\/?[A-Z]\w*/);
  if (rest) return `unfinished tag ${rest[0]}`;
  if (open.length) return `<${open[open.length - 1]}> is not closed`;

  let depth = 0;
  for (const ch of body.replace(/<[a-z][^>]*>/g, '')) {
    if (ch === '{') depth++;
    else if (ch === '}' && --depth < 0) return 'a } with no {';
  }
  if (depth > 0) return 'a { that is not closed';
  return null;
}
