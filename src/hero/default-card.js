/* The default card: used for any item whose bespoke card is not loaded. Plain print style. */
(() => {
  'use strict';

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  window.HeroCards.register('default', {
    width: 280,
    anchor: { x: 0, y: 26 },
    mount(root, item) {
      const card = el('div', 'hcd-card');
      card.appendChild(el('p', `hcd-kind hcd-k-${item.kind}`, item.kindLabel));
      card.appendChild(el('h3', 'hcd-name', item.name));
      card.appendChild(el('p', 'hcd-sentence', item.sentence));
      if (item.points && item.points.length) {
        const ul = el('ul', 'hcd-points');
        item.points.forEach((p) => ul.appendChild(el('li', '', p)));
        card.appendChild(ul);
      }
      const t = item.target || {};
      if (t.href && t.type !== 'none') {
        const a = el('a', 'hcd-link', t.label || 'Open');
        a.href = t.href;
        card.appendChild(a);
      }
      root.appendChild(card);
    },
    open() {},
    close() {},
  });
})();
