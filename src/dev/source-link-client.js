/* Dev only: Alt+click opens the source of what was clicked. Inside the editor portal's preview
   frame it tells the portal instead of opening VS Code. See source-link.mjs. */
const inPortal = window.parent !== window && window.parent.location.pathname.startsWith('/_editor');

const open = (file) => {
  if (inPortal) window.parent.postMessage({ type: 'source-link', file }, location.origin);
  else fetch(`/__open-in-editor?file=${encodeURIComponent(file)}`);
};

async function target(el) {
  const diagram = el.closest('[data-src-diagram]');
  if (diagram && el.closest('.fig-plot')) return diagram.dataset.srcDiagram;

  const heroItem = el.closest('#sea .item');
  const card = el.closest('.hc-frame');
  const key = heroItem?.dataset.id || card?.getAttribute('aria-label');
  if (key) {
    const res = await fetch(`/__source-hero?key=${encodeURIComponent(key)}`);
    return (await res.json()).file;
  }

  return el.closest('[data-src]')?.dataset.src;
}

const isPortal = location.pathname.startsWith('/_editor');

document.addEventListener(
  'click',
  async (e) => {
    if (!e.altKey || isPortal) return;
    e.preventDefault();
    e.stopPropagation();
    const file = await target(e.target);
    if (file) open(file);
    else console.info('[source-link] No source for this element.');
  },
  true,
);

/* In the portal: report the page, keep the scroll position across the reload after each save,
   and show the block the editor's cursor is in. */
if (inPortal) {
  window.parent.postMessage({ type: 'page', path: location.pathname }, location.origin);

  const key = `portal-scroll:${location.pathname}`;
  const saved = Number(sessionStorage.getItem(key));
  if (saved) requestAnimationFrame(() => window.scrollTo(0, saved));
  addEventListener('scroll', () => sessionStorage.setItem(key, String(scrollY)), { passive: true });

  const style = document.createElement('style');
  style.textContent = '.portal-cursor{outline:2px solid #BE5B40;outline-offset:4px;border-radius:2px;transition:outline-color .6s}';
  document.head.append(style);

  addEventListener('message', (e) => {
    if (e.origin !== location.origin || e.data?.type !== 'reveal') return;
    let best = null;
    let bestLine = 0;
    for (const el of document.querySelectorAll('[data-src]')) {
      const [, file, line] = el.dataset.src.match(/^(.*):(\d+)$/) || [];
      if (!file?.endsWith(`/${e.data.path}`)) continue;
      const n = Number(line);
      if (n <= e.data.line && n >= bestLine && el.tagName !== 'MAIN') {
        best = el;
        bestLine = n;
      }
    }
    document.querySelectorAll('.portal-cursor').forEach((el) => el.classList.remove('portal-cursor'));
    if (!best) return;
    best.classList.add('portal-cursor');
    const r = best.getBoundingClientRect();
    if (r.top < 60 || r.bottom > innerHeight - 40) best.scrollIntoView({ block: 'center', behavior: 'smooth' });
  });
}
