/* The editor portal: file list, CodeMirror editor in source, live and split modes, the page
   preview, and the actions behind the top bar. The file API is src/dev/editor-api.mjs. */
import { EditorView, keymap, lineNumbers, highlightActiveLine, drawSelection } from '@codemirror/view';
import { EditorState, Compartment, Annotation } from '@codemirror/state';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { markdown } from '@codemirror/lang-markdown';
import { syntaxHighlighting, HighlightStyle } from '@codemirror/language';
import { tags } from '@lezer/highlight';
import { createIcons, icons } from 'lucide';
import { livePreview, frontmatterLines } from './live.js';
import { assist, mdxProblem } from './assist.js';

const fromDisk = Annotation.define();

const highlight = HighlightStyle.define([
  { tag: tags.heading, fontWeight: '600' },
  { tag: tags.strong, fontWeight: '600' },
  { tag: tags.emphasis, fontStyle: 'italic' },
  { tag: [tags.link, tags.url], color: '#9A4630' },
  { tag: [tags.processingInstruction, tags.contentSeparator, tags.meta], color: '#8a857a' },
  { tag: [tags.angleBracket, tags.tagName], color: '#534AB7' },
  { tag: tags.attributeName, color: '#0F6E56' },
  { tag: tags.attributeValue, color: '#854F0B' },
  { tag: tags.monospace, color: '#55524A' },
]);

const $ = (id) => document.getElementById(id);
const app = $('app');
const frame = $('preview');

const state = { tree: null, entries: [], file: null, mode: localStorage.getItem('editor-mode') || 'split', frameUrl: null, saveTimer: null, saving: null };

/* ---------- API ---------- */

async function api(method, route, { query, json, body } = {}) {
  const qs = query ? `?${new URLSearchParams(query)}` : '';
  const res = await fetch(`/__editor/api/${route}${qs}`, {
    method,
    headers: json ? { 'Content-Type': 'application/json' } : undefined,
    body: json ? JSON.stringify(json) : body,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status}).`);
  return data;
}

function toast(text) {
  const t = $('toast');
  t.textContent = text;
  t.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => (t.hidden = true), 3200);
}

function setStatus(text, kind = '') {
  const s = $('status');
  s.textContent = text;
  s.className = `status ${kind}`;
}

const icon = (name) => `<i data-lucide="${name}"></i>`;
const drawIcons = () => createIcons({ icons });
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/* ---------- File list ---------- */

async function loadTree() {
  state.tree = await api('GET', 'tree');
  const t = state.tree;
  state.entries = [...t.writing, ...t.projects, ...t.home, ...t.diagrams, ...t.data];
  const section = (title, items, iconName) =>
    `<h3>${title}</h3>${items
      .map(
        (e) =>
          `<a href="#${encodeURIComponent(e.path)}" data-path="${esc(e.path)}" aria-current="${state.file?.path === e.path}">${icon(iconName)}<span>${esc(e.title)}</span>${e.draft ? '<span class="badge">Draft</span>' : ''}</a>`,
      )
      .join('')}`;
  $('tree').innerHTML = [
    section('Writing', t.writing, 'file-text'),
    section('Projects', t.projects, 'folder'),
    section('Home', t.home.map((e) => ({ ...e, title: e.slug === 'about' ? 'About' : e.title })), 'house'),
    section('Diagrams', t.diagrams, 'workflow'),
    section('Data', t.data, 'braces'),
  ].join('');
  drawIcons();
}

$('tree').addEventListener('click', (e) => {
  const a = e.target.closest('a[data-path]');
  if (!a) return;
  e.preventDefault();
  openFile(a.dataset.path);
});

const entryFor = (path) => state.entries.find((e) => e.path === path);

/* ---------- Editor ---------- */

const gutter = new Compartment();
const live = new Compartment();
const lang = new Compartment();

function extensionsFor(path) {
  return [
    gutter.of(state.mode === 'live' ? [] : lineNumbers()),
    live.of(state.mode === 'live' && path.endsWith('.mdx') ? livePreview({ path, openFile, openInVsCode }) : []),
    lang.of(path.endsWith('.json') ? [] : markdown()),
    history(),
    drawSelection(),
    highlightActiveLine(),
    syntaxHighlighting(highlight),
    frontmatterLines,
    EditorView.lineWrapping,
    path.endsWith('.mdx') ? assist({ inserts: INSERTS, components: COMPONENTS, link: insertLink }) : [],
    keymap.of([{ key: 'Mod-s', run: () => (saveNow({ force: true }), true) }, indentWithTab, ...defaultKeymap, ...historyKeymap]),
    EditorView.updateListener.of((u) => {
      if (u.docChanged && !u.transactions.some((t) => t.annotation(fromDisk))) scheduleSave();
      if (u.selectionSet || u.docChanged) scheduleReveal();
    }),
    EditorView.domEventHandlers({ paste: pasteImage, drop: dropImage }),
  ];
}

const view = new EditorView({ parent: $('editor') });

function applyMode() {
  app.dataset.mode = state.mode;
  document.querySelectorAll('.seg button').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.mode === state.mode)));
  if (!state.file) return;
  const isLive = state.mode === 'live' && state.file.path.endsWith('.mdx');
  view.dom.classList.toggle('cm-live', isLive);
  view.dispatch({
    effects: [
      gutter.reconfigure(state.mode === 'live' ? [] : lineNumbers()),
      live.reconfigure(isLive ? livePreview({ path: state.file.path, openFile, openInVsCode }) : []),
    ],
  });
}

document.querySelector('.seg').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-mode]');
  if (!b) return;
  state.mode = b.dataset.mode;
  localStorage.setItem('editor-mode', state.mode);
  applyMode();
  if (state.mode === 'split' && state.file) setFrame(entryFor(state.file.path)?.url);
});

async function openFile(path, line) {
  if (state.file?.path !== path) {
    await saveNow({ force: true });
    const { text } = await api('GET', 'file', { query: { path } });
    state.file = { path, saved: text };
    state.dirty = false;
    view.setState(EditorState.create({ doc: text, extensions: extensionsFor(path) }));
    $('empty').hidden = true;
    $('path').textContent = path.replace(/^src\//, '');
    window.history.replaceState(null, '', `#${encodeURIComponent(path)}`);
    document.querySelectorAll('#tree a').forEach((a) => a.setAttribute('aria-current', String(a.dataset.path === path)));
    applyMode();
    updateActions();
    setStatus('Saved', 'ok');
    const url = entryFor(path)?.url;
    if (url) setFrame(url);
  }
  if (line) jumpTo(line);
  else if (view.state.selection.main.head === 0) {
    const fm = view.state.doc.toString().match(/^---\r?\n[\s\S]*?\r?\n---\r?\n(?:import .*\r?\n)*\s*/);
    if (fm) view.dispatch({ selection: { anchor: fm[0].length } });
  }
  view.focus();
}

function jumpTo(lineNo) {
  const doc = view.state.doc;
  const line = doc.line(Math.min(Math.max(1, lineNo), doc.lines));
  view.dispatch({ selection: { anchor: line.from }, effects: EditorView.scrollIntoView(line.from, { y: 'center' }) });
}

/* Autosave waits for a second of quiet, and holds while the MDX is half-written so the preview
   never shows a compile error mid-edit. Mod-s saves regardless. */
const SAVE_DELAY = 1000;

function scheduleSave() {
  state.dirty = true;
  setStatus('Unsaved', 'warn');
  clearTimeout(state.saveTimer);
  state.saveTimer = setTimeout(() => saveNow(), SAVE_DELAY);
}

async function saveNow({ force = false } = {}) {
  clearTimeout(state.saveTimer);
  if (!state.file || !state.dirty) return state.saving;
  if (!force && state.file.path.endsWith('.mdx')) {
    const problem = mdxProblem(view.state.doc.toString());
    if (problem) {
      setStatus(`Waiting: ${problem}`, 'warn');
      return state.saving;
    }
  }
  state.dirty = false;
  state.inFlight = true;
  const file = state.file;
  const path = file.path;
  const text = view.state.doc.toString();
  setStatus('Saving…');
  state.saving = api('GET', 'file', { query: { path } })
    .then(({ text: disk }) => {
      if (disk !== file.saved && disk !== text && !confirm(`${path} changed outside the editor since it was opened.\n\nOK saves your version over it. Cancel loads the version on disk and drops your unsaved edits.`)) {
        file.saved = disk;
        replaceDoc(disk);
        throw new Error(KEPT_DISK);
      }
      return api('PUT', 'file', { query: { path }, body: text });
    })
    .then(() => {
      file.saved = text;
      if (state.file?.path === path && !state.dirty) setStatus('Saved', 'ok');
      refreshTitles(path, text);
      refreshChanges();
    })
    .catch((err) => {
      if (err.message === KEPT_DISK) return setStatus('Saved', 'ok');
      state.dirty = true;
      setStatus(err.message, 'err');
    })
    .finally(() => (state.inFlight = false));
  return state.saving;
}
const KEPT_DISK = 'kept-disk-version';

/* Replaces the document with the file as it is on disk, without marking it for saving. */
function replaceDoc(text) {
  const head = Math.min(view.state.selection.main.head, text.length);
  view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: text }, selection: { anchor: head }, annotations: fromDisk.of(true) });
  state.dirty = false;
  setStatus('Saved', 'ok');
}

/* Changes made outside the portal (VS Code, an agent) load in when there are no unsaved edits. */
async function syncFromDisk() {
  const file = state.file;
  if (!file || state.dirty || state.inFlight) return;
  const { text } = await api('GET', 'file', { query: { path: file.path } }).catch(() => ({}));
  if (text == null || text === file.saved || state.file !== file || state.dirty) return;
  file.saved = text;
  replaceDoc(text);
  toast('Reloaded: the file changed outside the editor.');
}
window.addEventListener('focus', syncFromDisk);
setInterval(syncFromDisk, 3000);

/* The sidebar title and draft badge follow the frontmatter as it is edited. */
function refreshTitles(path, text) {
  const e = entryFor(path);
  if (!e || !path.endsWith('.mdx')) return;
  const title = text.match(/^title:\s*(.+)$/m)?.[1]?.replace(/^(['"])(.*)\1$/, '$2');
  const draft = /^draft:\s*true\s*$/m.test(text);
  if ((title && title !== e.title) || draft !== !!e.draft) loadTree();
}

function openInVsCode(path = state.file?.path, line) {
  if (!path || !state.tree) return;
  const at = line || view.state.doc.lineAt(view.state.selection.main.head).number;
  fetch(`/__open-in-editor?file=${encodeURIComponent(`${state.tree.root}/${path}:${at}`)}`);
}
$('vscode-btn').addEventListener('click', () => openInVsCode());

/* ---------- Preview ---------- */

function setFrame(url) {
  if (!url || url === state.frameUrl) return;
  state.frameUrl = url;
  frame.src = url;
  $('preview-url').textContent = url;
}

function scheduleReveal() {
  clearTimeout(scheduleReveal.timer);
  scheduleReveal.timer = setTimeout(() => {
    if (state.mode !== 'split' || !state.file?.path.endsWith('.mdx')) return;
    const line = view.state.doc.lineAt(view.state.selection.main.head).number;
    frame.contentWindow?.postMessage({ type: 'reveal', path: state.file.path, line }, location.origin);
  }, 150);
}

window.addEventListener('message', (e) => {
  if (e.origin !== location.origin || !e.data) return;
  if (e.data.type === 'source-link') {
    const m = String(e.data.file).match(/\/(src\/.+):(\d+)$/);
    if (!m) return;
    if (!/^src\/(content|data)\//.test(m[1])) return toast('That part of the page comes from code, not content.');
    openFile(m[1], Number(m[2]));
  }
  if (e.data.type === 'page') {
    $('preview-url').textContent = e.data.path;
    if (e.data.path === state.frameUrl) return;
    state.frameUrl = e.data.path;
    const match = state.entries.find((x) => x.url === e.data.path && !x.path.startsWith('src/data/'));
    if (match && match.path !== state.file?.path) openFile(match.path);
  }
});

/* ---------- Top bar actions ---------- */

function updateActions() {
  const path = state.file?.path || '';
  const isPost = path.startsWith('src/content/writing/');
  const hasUrl = isPost || path.startsWith('src/content/projects/');
  $('url-btn').hidden = !hasUrl;
  $('publish-btn').hidden = !isPost;
  $('project-pick').hidden = !isPost;
  if (isPost) {
    const current = view.state.doc.toString().match(/^---\r?\n[\s\S]*?^project:\s*(\S+)/m)?.[1] || '';
    $('project-select').innerHTML = [{ slug: '', title: 'No project' }, ...state.tree.projects]
      .map((p) => `<option value="${esc(p.slug)}"${p.slug === current ? ' selected' : ''}>${esc(p.title)}</option>`)
      .join('');
  }
  if (isPost) {
    const draft = entryFor(path)?.draft;
    $('publish-btn').innerHTML = draft ? `${icon('send')}Publish` : `${icon('eye-off')}Unpublish`;
  }
  drawIcons();
}

/* The project picker sets, changes or removes the post's project: line in its frontmatter. */
$('project-select').addEventListener('change', (e) => {
  const slug = e.target.value;
  const doc = view.state.doc.toString();
  const fm = doc.match(/^---\r?\n[\s\S]*?\r?\n---/);
  if (!fm) return toast('This post has no frontmatter.');
  const eol = doc.includes('\r\n') ? '\r\n' : '\n';
  const line = fm[0].match(/^project:.*(\r?\n)?/m);
  let change;
  if (line) {
    const from = line.index;
    change = slug ? { from, to: from + line[0].trimEnd().length, insert: `project: ${slug}` } : { from, to: from + line[0].length, insert: '' };
  } else if (slug) {
    const summary = fm[0].match(/^summary:.*$/m);
    const at = summary ? summary.index + summary[0].length : fm[0].lastIndexOf('---') - eol.length;
    change = { from: at, insert: `${eol}project: ${slug}` };
  }
  if (change) view.dispatch({ changes: change });
  toast(slug ? `Listed on the ${e.target.selectedOptions[0].textContent} page.` : 'Not listed on any project page.');
});

async function refreshChanges() {
  try {
    const { changed } = await api('GET', 'git');
    $('change-count').hidden = !changed.length;
    $('change-count').textContent = changed.length;
    return changed;
  } catch {
    return [];
  }
}

function wireDialog(id, onSubmit) {
  const dlg = $(id);
  const form = dlg.querySelector('form');
  const err = form.querySelector('.err');
  form.querySelectorAll('[value="cancel"]').forEach((b) => b.addEventListener('click', () => dlg.close()));
  form.addEventListener('input', () => err && (err.hidden = true));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await onSubmit(new FormData(form));
      dlg.close();
    } catch (ex) {
      if (!err) return toast(ex.message);
      err.textContent = ex.message;
      err.hidden = false;
    }
  });
  return dlg;
}

const slugify = (t) => t.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/, '');

const newDlg = wireDialog('new-dialog', async (fd) => {
  const post = await api('POST', 'new', { json: { title: fd.get('title'), summary: fd.get('summary') } });
  await loadTree();
  await openFile(post.path);
  setFrame(post.url);
  toast('Draft created. It stays off the site until you publish it.');
});
$('new-btn').addEventListener('click', () => {
  $('new-form').reset();
  $('new-url').textContent = '';
  newDlg.showModal();
});
$('new-form').title.addEventListener('input', (e) => {
  const s = slugify(e.target.value);
  $('new-url').textContent = s ? `URL: /writing/${s}/` : '';
});

const urlDlg = wireDialog('url-dialog', async (fd) => {
  const res = await api('POST', 'rename', { json: { path: state.file.path, slug: fd.get('slug') } });
  state.file = null;
  await loadTree();
  await openFile(res.path);
  if (res.url) setFrame(res.url);
  toast(res.changed.length ? `URL changed. Updated links in ${res.changed.length} file${res.changed.length > 1 ? 's' : ''}.` : 'URL changed.');
});
$('url-btn').addEventListener('click', async () => {
  await saveNow({ force: true });
  const e = entryFor(state.file.path);
  $('url-current').textContent = `Current URL: ${e.url}`;
  $('url-form').slug.value = e.slug;
  urlDlg.showModal();
});

const publishDlg = wireDialog('publish-dialog', async () => {
  const draft = !entryFor(state.file.path).draft;
  await saveNow({ force: true });
  const res = await api('POST', 'draft', { json: { path: state.file.path, draft } });
  const { text } = await api('GET', 'file', { query: { path: state.file.path } });
  state.file.saved = text;
  replaceDoc(text);
  await loadTree();
  updateActions();
  refreshChanges();
  toast(draft ? 'Unpublished. Its hero item is kept and hidden until it is published again.' : res.heroAdded ? 'Published, with a hero item added.' : 'Published.');
});
$('publish-btn').addEventListener('click', () => {
  const draft = entryFor(state.file.path).draft;
  $('publish-title').textContent = draft ? 'Publish this post' : 'Unpublish this post';
  $('publish-note').textContent = draft
    ? 'The post joins the writing list on the home page and its hero item shows again. A post with no hero item gets one: its title as the name and its summary as the card text. The site updates when the branch is pushed.'
    : 'The post leaves the writing list and its page is not built. Its hero item stays in hero-items.json, hidden from the hero until the post is published again.';
  $('publish-go').textContent = draft ? 'Publish' : 'Unpublish';
  publishDlg.showModal();
});

const commitDlg = wireDialog('commit-dialog', async (fd) => {
  const res = await api('POST', 'commit', { json: { message: fd.get('message') } });
  refreshChanges();
  toast(`Committed ${res.committed.length} file${res.committed.length > 1 ? 's' : ''}: ${res.head}`);
});
$('commit-btn').addEventListener('click', async () => {
  await saveNow({ force: true });
  const changed = await refreshChanges();
  if (!changed.length) return toast('There are no content changes to commit.');
  $('commit-files').innerHTML = changed.map((c) => `<li>${esc(c.status)} ${esc(c.path.replace(/^src\//, ''))}</li>`).join('');
  const titles = changed.map((c) => entryFor(c.path)?.title).filter(Boolean);
  $('commit-form').message.value = titles.length === 1 ? `docs: update "${titles[0]}"` : 'docs: update site content';
  $('commit-err').hidden = true;
  commitDlg.showModal();
});

/* ---------- Insert menu ---------- */

const nextNumber = (re) => Math.max(0, ...[...view.state.doc.toString().matchAll(re)].map((m) => Number(m[1]))) + 1;

function insertBlock(text) {
  const line = view.state.doc.lineAt(view.state.selection.main.head);
  const at = line.to;
  const prefix = line.text.trim() ? '\n\n' : '';
  view.dispatch({ changes: { from: at, insert: `${prefix}${text}\n` }, selection: { anchor: at + prefix.length + text.length } });
  view.focus();
}

function wrapSelection(before, after, placeholder) {
  const { from, to } = view.state.selection.main;
  const inner = view.state.sliceDoc(from, to) || placeholder;
  view.dispatch({ changes: { from, to, insert: `${before}${inner}${after}` }, selection: { anchor: from + before.length, head: from + before.length + inner.length } });
  view.focus();
}

function addImport(name) {
  const doc = view.state.doc.toString();
  if (new RegExp(`^import ${name} from`, 'm').test(doc)) return;
  const fm = doc.match(/^---\r?\n[\s\S]*?\r?\n---\r?\n/);
  const at = fm ? fm[0].length : 0;
  view.dispatch({ changes: { from: at, insert: `import ${name} from '../diagrams/${name}.astro';\n` } });
}

/* Inserts a block and selects its placeholder, so typing replaces it. */
function insertSelecting(text, placeholder) {
  insertBlock(text);
  const end = view.state.selection.main.head;
  const start = end - text.length;
  const i = text.indexOf(placeholder);
  if (i >= 0) view.dispatch({ selection: { anchor: start + i, head: start + i + placeholder.length } });
}

const insertLink = () => wrapSelection('[', '](https://)', 'link text');

/* A margin note at the cursor: a <Ref> here and its <Note> in the paragraph group, wrapping the
   paragraph in a <Block> when it has none. The cursor lands in the note's text. */
function addNoteHere() {
  const doc = view.state.doc;
  const pos = view.state.selection.main.head;
  const n = nextNumber(/<(?:Note|Ref) n="(\d+)"/g);
  const ref = `<Ref n="${n}" />`;
  const note = `<Note n="${n}" slot="notes">The note.</Note>`;
  const text = doc.toString();
  const open = text.lastIndexOf('<Block>', pos);
  const closeBefore = text.lastIndexOf('</Block>', pos);
  const close = text.indexOf('</Block>', pos);
  const changes = [{ from: pos, insert: ref }];
  let noteAt;
  if (open >= 0 && open > closeBefore && close >= 0) {
    changes.push({ from: close, insert: `${note}\n` });
    noteAt = close + ref.length;
  } else {
    let first = doc.lineAt(pos).number;
    let last = first;
    while (first > 1 && doc.line(first - 1).text.trim()) first--;
    while (last < doc.lines && doc.line(last + 1).text.trim()) last++;
    changes.push({ from: doc.line(first).from, insert: '<Block>\n' });
    changes.push({ from: doc.line(last).to, insert: `\n\n${note}\n</Block>` });
    noteAt = doc.line(last).to + ref.length + '<Block>\n'.length + 2;
  }
  const noteText = noteAt + note.indexOf('The note.');
  view.dispatch({ changes, selection: { anchor: noteText, head: noteText + 'The note.'.length } });
  view.focus();
}

const INSERTS = [
  { label: 'Heading', hint: '##', icon: 'heading-2', run: () => insertSelecting('## Heading', 'Heading') },
  { label: 'Subheading', hint: '###', icon: 'heading-3', run: () => insertSelecting('### Subheading', 'Subheading') },
  { label: 'List', hint: '-', icon: 'list', run: () => insertSelecting('- Item\n- Item', 'Item') },
  { label: 'Link', hint: 'Ctrl+K', icon: 'link', run: insertLink },
  { label: 'Margin note here', hint: 'Ref and Note', icon: 'message-square-text', run: addNoteHere },
  { label: 'Table', hint: 'with a caption', icon: 'table', run: () => insertSelecting('<Table caption="What the table shows." id="tbl-new">\n\n| Column | Column |\n| --- | --- |\n| Cell | Cell |\n\n</Table>', 'What the table shows.') },
  { label: 'Figure', hint: 'a diagram', icon: 'workflow', run: () => openFigureDialog() },
  { label: 'Image', hint: 'or paste one', icon: 'image', run: () => $('image-input').click() },
];

const COMPONENTS = [
  { name: 'Block', hint: 'paragraphs with margin notes', run: () => insertSelecting('<Block>\nText.\n</Block>', 'Text.') },
  { name: 'Ref', hint: 'margin note here', run: addNoteHere },
  { name: 'Note', hint: 'margin note here', run: addNoteHere },
  { name: 'Figure', hint: 'a diagram', run: () => openFigureDialog() },
  { name: 'Table', hint: 'a captioned table', run: INSERTS[5].run },
];

const menu = $('insert-menu');
menu.innerHTML = INSERTS.map((it, i) => `<button type="button" role="menuitem" data-i="${i}">${icon(it.icon)}${it.label}</button>`).join('');
function toggleMenu(open) {
  menu.hidden = !open;
  $('insert-btn').setAttribute('aria-expanded', String(open));
  if (open) menu.querySelector('button')?.focus();
}
$('insert-btn').addEventListener('click', () => {
  if (!state.file?.path.endsWith('.mdx')) return toast('Open a post or project page to insert into it.');
  toggleMenu(menu.hidden);
});
menu.addEventListener('click', (e) => {
  const b = e.target.closest('button[data-i]');
  if (!b) return;
  toggleMenu(false);
  INSERTS[b.dataset.i].run();
});
menu.addEventListener('keydown', (e) => {
  const items = [...menu.querySelectorAll('button')];
  const i = items.indexOf(document.activeElement);
  if (e.key === 'ArrowDown') items[(i + 1) % items.length].focus();
  else if (e.key === 'ArrowUp') items[(i - 1 + items.length) % items.length].focus();
  else if (e.key === 'Escape') {
    toggleMenu(false);
    $('insert-btn').focus();
  } else return;
  e.preventDefault();
});
document.addEventListener('click', (e) => {
  if (!e.target.closest('.menu-wrap')) toggleMenu(false);
});

const figureDlg = wireDialog('figure-dialog', async (fd) => {
  const name = fd.get('diagram');
  const caption = (fd.get('caption') || '').trim() || 'What the diagram shows.';
  const n = nextNumber(/<Figure[\s\S]*?\bn=\{(\d+)\}/g);
  const id = `fig-${slugify(name)}`;
  insertBlock(
    `<Figure\n  id="${id}"\n  n={${n}}\n  height={400}\n  mobile="0 0 660 400"\n  label="Describe the diagram for screen readers."\n  caption=${JSON.stringify(caption)}\n  notes={[]}\n>\n  <${name} />\n</Figure>`,
  );
  addImport(name);
});
function openFigureDialog() {
  $('figure-diagram').innerHTML = state.tree.diagrams.map((d) => `<option>${esc(d.title)}</option>`).join('');
  $('figure-form').caption.value = '';
  figureDlg.showModal();
}

/* ---------- Images ---------- */

async function uploadImage(file, at) {
  if (!state.file?.path.endsWith('.mdx')) return toast('Open a post or project page to add an image.');
  try {
    const res = await api('POST', 'image', { query: { for: state.file.path, name: file.name || 'image.png' }, body: file });
    const text = `![${res.alt}](${res.src})`;
    const pos = at ?? view.state.selection.main.head;
    view.dispatch({ changes: { from: pos, insert: text }, selection: { anchor: pos + text.length } });
    toast(`Image saved as ${res.src.replace('./', '')}. Edit the alt text in the brackets.`);
  } catch (err) {
    toast(err.message);
  }
}
$('image-input').addEventListener('change', (e) => {
  const f = e.target.files[0];
  if (f) uploadImage(f);
  e.target.value = '';
});
function pasteImage(e) {
  const f = [...(e.clipboardData?.files || [])].find((x) => x.type.startsWith('image/'));
  if (!f) return false;
  e.preventDefault();
  uploadImage(f);
  return true;
}
function dropImage(e, v) {
  const f = [...(e.dataTransfer?.files || [])].find((x) => x.type.startsWith('image/'));
  if (!f) return false;
  e.preventDefault();
  uploadImage(f, v.posAtCoords({ x: e.clientX, y: e.clientY }) ?? undefined);
  return true;
}

/* ---------- Start ---------- */

window.addEventListener('beforeunload', (e) => {
  if (state.dirty) {
    saveNow({ force: true });
    e.preventDefault();
  }
});

drawIcons();
applyMode();
await loadTree();
refreshChanges();
const start = decodeURIComponent(location.hash.slice(1));
if (start && entryFor(start)) openFile(start);
