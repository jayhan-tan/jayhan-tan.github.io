/* Dev only: Alt+click opens the source of what was clicked. See source-link.mjs. */
const open = (file) => fetch(`/__open-in-editor?file=${encodeURIComponent(file)}`);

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

document.addEventListener(
  'click',
  async (e) => {
    if (!e.altKey) return;
    e.preventDefault();
    e.stopPropagation();
    const file = await target(e.target);
    if (file) open(file);
    else console.info('[source-link] No source for this element.');
  },
  true,
);
