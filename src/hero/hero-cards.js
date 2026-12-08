/* Card host: the registry every card script calls, plus mounting, placement, the leader line and
   open/close. Interaction state (hover, pin, focus) lives in sea.js, which drives this host.

   A card opens beside its icon. The host picks the side with room and, when the icon sits where no
   side has room, asks sea.js to slide the strip so the icon moves to a spot that has. The leader
   leaves the icon straight across or straight up or down, turns at most one corner, and meets the
   card's outline on the edge that faces the icon. The card then grows out of the leader's end. */
(() => {
  'use strict';

  const KIND = { tech: 'Technology', experience: 'Experience', personal: 'Personal', writing: 'Writing' };
  const PHONE_CARD = 300;
  const BELOW_HERO = 180;
  const CLOSE_MS = 200;
  const GAP = 36;            /* icon ring to card edge */
  const MAX_LEADER = 140;
  const MIN_JOG = 22;        /* shortest first leg of an elbow, beyond the ring */
  const CORNER = 7;
  const LIFT = 1.12;         /* the open icon's scale, as in sea.js */
  const EMERGE_DELAY = 60;   /* the card starts to grow as the leader lands */
  const DESKTOP_SCALES = [1, 0.92, 0.84];
  const MAX_INSET = 56;      /* how far inside its box a card's outline may sit where the leader meets it */

  const defs = Object.create(null);
  const mounted = Object.create(null);
  const reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
  const SHAPES = window.HERO_CARD_SHAPES || {};

  let layer = null;
  let svg = null;
  let geometry = null;
  let cur = null;
  const closing = new Set();
  const listeners = { enter: () => {}, leave: () => {}, focusout: () => {} };

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const overlap = (a, b) => Math.max(0, Math.min(a.r, b.r) - Math.max(a.l, b.l)) * Math.max(0, Math.min(a.b, b.b) - Math.max(a.t, b.t));
  const svgEl = (tag, cls) => { const n = document.createElementNS('http://www.w3.org/2000/svg', tag); n.setAttribute('class', cls); return n; };

  function register(id, def) {
    if (!id || !def || typeof def.mount !== 'function') throw new Error(`HeroCards.register("${id}"): a def with mount(root, item) is required`);
    defs[id] = def;
  }

  function defFor(id) { return defs[id] || defs.default; }

  /* Bespoke cards load on first open: the card layer's data-cards lists the ids that have a folder
     under data-card-base, each holding card.css and card.js. Until then nothing of a card is fetched. */
  const bespoke = new Set();
  let cardBase = '';
  const loading = Object.create(null);

  function ready(id) { return !!defs[id] || !bespoke.has(id); }

  function load(id) {
    if (ready(id)) return Promise.resolve();
    if (loading[id]) return loading[id];
    const base = `${cardBase}${id}/`;
    const css = new Promise((done) => {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = `${base}card.css`;
      link.onload = done;
      link.onerror = done;
      document.head.appendChild(link);
    });
    const js = new Promise((done) => {
      const script = document.createElement('script');
      script.src = `${base}card.js`;
      script.onload = done;
      script.onerror = () => { console.warn(`Card "${id}" did not load from ${base}; the default card is used.`); done(); };
      document.body.appendChild(script);
    });
    loading[id] = Promise.all([css, js]).then(() => { bespoke.delete(id); });
    return loading[id];
  }

  function ensure(item) {
    const def = defFor(item.id);
    const have = mounted[item.id];
    if (have && have.def === def) return have;
    if (have) { have.frame.remove(); have.lead.remove(); }
    const cardId = defs[item.id] ? item.id : 'default';
    const frame = document.createElement('div');
    frame.className = 'hc-frame';
    frame.setAttribute('role', 'group');
    frame.setAttribute('aria-label', item.name);
    const grow = document.createElement('div');
    grow.className = 'hc-grow';
    const root = document.createElement('div');
    root.className = `hc-root hc-${cardId}`;
    root.dataset.state = 'closed';
    if (def.width) root.style.width = `${def.width}px`;
    if (def.height) root.style.height = `${def.height}px`;
    grow.appendChild(root);
    frame.appendChild(grow);
    layer.appendChild(frame);
    def.mount(root, Object.assign({ kindLabel: KIND[item.kind] || item.kind }, item));
    const lead = svgEl('g', 'ld');
    const path = svgEl('path', 'ld-line');
    path.setAttribute('pathLength', '1');
    const dot = svgEl('circle', 'ld-dot');
    dot.setAttribute('r', '2.5');
    const tick = svgEl('path', 'ld-tick');
    lead.append(path, dot, tick);
    svg.appendChild(lead);
    const m = { item, def, shape: SHAPES[cardId] || null, frame, grow, root, lead, path, dot, tick, timer: 0, hideTimer: 0, w: 0, h: 0, len: 0 };
    frame.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') listeners.enter(item); });
    frame.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') listeners.leave(item); });
    frame.addEventListener('focusout', (e) => { if (!frame.contains(e.relatedTarget)) listeners.focusout(item, e.relatedTarget); });
    mounted[item.id] = m;
    return m;
  }

  function measure(m) {
    m.w = m.def.width || m.root.offsetWidth;
    m.h = m.def.height || m.root.offsetHeight;
  }

  /* How far the card's outline sits inside its box at offset d along a side ('l', 'r', 't', 'b').
     host/card-shapes.js holds the measured outlines; a card without one is taken as a full box. */
  function insetAt(m, side, d) {
    if (!m.shape) return 0;
    const arr = m.shape[side];
    const v = arr[clamp(Math.round(d / m.shape.step), 0, arr.length - 1)];
    return v == null ? 999 : v;
  }
  const edgeLen = (m, side) => (side === 'l' || side === 'r' ? m.h : m.w);

  /* The attach offset along a side: the wanted offset when the outline is there, otherwise the
     nearest offset in the side's middle region whose outline is close to the box edge. With
     minJog, the result is either the wanted offset or at least minJog away from it. */
  function attachAt(m, side, want, lo, hi, minJog) {
    const ok = (d) => { const i = insetAt(m, side, d); return i <= MAX_INSET && i >= -24; };
    if (want >= lo && want <= hi && ok(want)) return want;
    let best = null;
    for (let d = lo; d <= hi; d += 4) {
      if (!ok(d)) continue;
      const dist = Math.abs(d - want);
      if (dist < minJog) continue;
      if (best === null || dist < Math.abs(best - want)) best = d;
    }
    return best;
  }

  /* Length of the segment p0-p1 that lies inside rect r (Liang-Barsky clipping). */
  function segInside(p0, p1, r) {
    const dx = p1.x - p0.x;
    const dy = p1.y - p0.y;
    let t0 = 0;
    let t1 = 1;
    const test = (p, q) => {
      if (p === 0) return q >= 0;
      const t = q / p;
      if (p < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; }
      return true;
    };
    if (test(-dx, p0.x - r.l) && test(dx, r.r - p0.x) && test(-dy, p0.y - r.t) && test(dy, r.b - p0.y)) return Math.max(0, t1 - t0) * Math.hypot(dx, dy);
    return 0;
  }

  /* Layer coordinates: relative to the card layer, which sits at the top left of <main>. */
  function toLayer(r) {
    const lr = layer.getBoundingClientRect();
    return { l: r.left - lr.left, t: r.top - lr.top, r: r.right - lr.left, b: r.bottom - lr.top, w: r.width, h: r.height };
  }

  function iconCircle(iconEl) {
    const ic = iconEl.querySelector('.ic');
    const r = toLayer(ic.getBoundingClientRect());
    return { x: r.l + r.w / 2, y: r.t + r.h / 2, R: (ic.offsetWidth / 2 + 8) * LIFT };
  }

  /* The leader's points for an icon at c and an attach point a on the given side of the card.
     Sides 'l' and 'r' are met horizontally, 't' and 'b' vertically. */
  function route(c, a, side) {
    const horiz = side === 'l' || side === 'r';
    if (horiz) {
      const dir = a.x >= c.x ? 1 : -1;
      if (Math.abs(a.y - c.y) < 3) return [{ x: c.x + dir * c.R, y: a.y }, a];
      const vdir = a.y >= c.y ? 1 : -1;
      return [{ x: c.x, y: c.y + vdir * c.R }, { x: c.x, y: a.y }, a];
    }
    const dir = a.y >= c.y ? 1 : -1;
    if (Math.abs(a.x - c.x) < 3) return [{ x: a.x, y: c.y + dir * c.R }, a];
    const hdir = a.x >= c.x ? 1 : -1;
    return [{ x: c.x + hdir * c.R, y: c.y }, { x: a.x, y: c.y }, a];
  }

  function routeLength(pts) {
    let len = 0;
    for (let i = 1; i < pts.length; i++) len += Math.abs(pts[i].x - pts[i - 1].x) + Math.abs(pts[i].y - pts[i - 1].y);
    return len;
  }

  /* Search: every spot the icon may stand (stops, from sea.js), every side of it, every slide of the
     card along that side. A placement is ruled out when the card covers his face or the hero text,
     or the leader is long or crosses him; otherwise it costs more the more of his body it covers,
     the further it hangs below the hero, the further the strip has to slide and the longer the leader. */
  function plan(card, c, stops, g, prev, s) {
    const m = { w: card.w * s, h: card.h * s };
    const inset_ = (side, d) => insetAt(card, side, d / s) * s;
    const hero = toLayer(g.hero);
    const face = toLayer(g.face);
    const faceBox = { l: face.l - 8, r: face.r + 8, t: face.t - 8, b: face.b + 18 };
    const body = g.body.map(toLayer);
    const texts = g.texts.map(toLayer).map((t) => ({ l: t.l - 14, r: t.r + 14, t: t.t - 8, b: t.b + 8 }));
    const soft = g.soft.map(toLayer).map((t) => ({ l: t.l - 8, r: t.r + 8, t: t.t - 6, b: t.b + 6 }));
    const lr = layer.getBoundingClientRect();
    const xMin = hero.l + 8;
    const xMax = hero.r - m.w - 8;
    const yMin = hero.t + 8;
    const yMax = hero.b + BELOW_HERO - m.h;
    const bodyTop = body.length ? body[0].t : 1e9;
    let best = null;

    const consider = (stop, cx, side, x, y, moveCost) => {
      if (x < xMin || x > xMax || y < yMin || y > yMax) return;
      const horiz = side === 'l' || side === 'r';
      const len = edgeLen(m, side);
      const want = horiz ? c.y - y : cx - x;
      const edge = Math.max(36, len * 0.12);
      const du = attachAt(card, side, want / s, edge / s, (len - edge) / s, (c.R + MIN_JOG) / s);
      if (du === null) return;
      const d = du * s;
      const inset = inset_(side, d);
      const a = side === 'l' ? { x: x + inset, y: y + d } : side === 'r' ? { x: x + m.w - inset, y: y + d } : side === 't' ? { x: x + d, y: y + inset } : { x: x + d, y: y + m.h - inset };
      const pts = route({ x: cx, y: c.y, R: c.R }, a, side);
      const length = routeLength(pts);
      if (length > MAX_LEADER) return;
      const rect = { l: x, r: x + m.w, t: y, b: y + m.h };
      let cost = moveCost + length * 0.35 + Math.max(0, inset) * 0.6 + (pts.length > 2 ? 22 : 0) + (Math.abs(d - len / 2) / len) * 24;
      if (cost >= (best ? best.cost : Infinity)) return;
      if (overlap(rect, faceBox) > 0) return;
      for (const t of texts) if (overlap(rect, t) > 0) return;
      for (const t of soft) cost += overlap(rect, t) * 0.03;
      cost += Math.max(0, rect.b - (hero.b - 10)) * 0.9;
      if (rect.b > bodyTop) for (const b of body) cost += overlap(rect, b) * 0.014;
      for (let i = 1; i < pts.length; i++) {
        if (segInside(pts[i - 1], pts[i], faceBox) > 0) return;
        for (const b of body) cost += segInside(pts[i - 1], pts[i], b) * 40;
      }
      if (prev) cost += Math.hypot(x - prev.x, y - prev.y) * 0.05;
      if (cost < (best ? best.cost : Infinity)) best = { cost, stop, cx, side, x, y, d, a, length, elbow: pts.length > 2, s };
    };

    for (const stop of stops) {
      const cx = stop.x - lr.left;
      const moveCost = stop.dist > 1 ? 34 + stop.dist * 0.2 : 0;
      if (best && moveCost >= best.cost) continue;
      const reach = c.R + GAP;
      for (let y = c.y - m.h * 0.8 - 90; y <= c.y - m.h * 0.2 + 90; y += 10) {
        consider(stop, cx, 'l', cx + reach, y, moveCost);
        consider(stop, cx, 'r', cx - reach - m.w, y, moveCost);
      }
      for (let x = cx - m.w * 0.8 - 90; x <= cx - m.w * 0.2 + 90; x += 10) {
        consider(stop, cx, 'b', x, c.y - reach - m.h, moveCost);
        consider(stop, cx, 't', x, c.y + reach, moveCost);
      }
    }
    return best;
  }

  /* Phones: the card sits under the field, and the leader drops straight from the icon to the
     card's top edge down a column that clears him. */
  function planPhone(m, c, stops, g) {
    const hero = toLayer(g.hero);
    const body = g.body.map(toLayer);
    const lr = layer.getBoundingClientRect();
    const s = Math.min(1, PHONE_CARD / m.w);
    const w = m.w * s;
    const x = clamp(hero.l + (hero.w - w) / 2, hero.l + 8, hero.r - w - 8);
    const y = hero.b + 14;
    let best = null;
    for (const stop of stops) {
      const cx = stop.x - lr.left;
      const d = (cx - x) / s;
      if (d < 12 || d > m.w - 12) continue;
      const inset = insetAt(m, 't', d);
      const a = { x: cx, y: y + Math.min(inset, 60) * s };
      const p0 = { x: cx, y: c.y + c.R };
      let cost = (stop.dist > 1 ? 20 + stop.dist * 0.2 : 0) + Math.max(0, inset) * 3 + (inset > 14 ? 400 : 0) + (inset < -24 ? 400 : 0);
      for (const b of body) cost += segInside(p0, a, { l: b.l - 6, r: b.r + 6, t: b.t, b: b.b }) * 40;
      if (!best || cost < best.cost) best = { cost, stop, cx, side: 't', x, y, d, a, length: a.y - p0.y, elbow: false, s };
    }
    return best;
  }

  /* On phones a card wider than 300px is scaled down; text that would fall under 12px is set larger. */
  function keepLegible(root, s) {
    const small = [];
    root.querySelectorAll('*').forEach((n) => {
      if (!(n instanceof HTMLElement) || ![...n.childNodes].some((k) => k.nodeType === 3 && k.textContent.trim())) return;
      const px = parseFloat(getComputedStyle(n).fontSize);
      if (px * s < 12) small.push([n, Math.ceil((12 / s) * 10) / 10]);
    });
    small.forEach(([n, px]) => { n.style.fontSize = `${px}px`; });
  }

  function place(m, iconEl, stops) {
    const g = geometry();
    const c = iconCircle(iconEl);
    const lr = layer.getBoundingClientRect();
    const here = [{ x: c.x + lr.left, dist: 0 }];
    let p = null;
    if (g.phone) p = planPhone(m, c, stops || here, g);
    /* A card too wide for any open spot (narrow desktop windows) is tried a little smaller. */
    else for (const s of DESKTOP_SCALES) { p = plan(m, c, stops || here, g, m.placed, s); if (p) break; }
    if (!p) {
      /* Nowhere clean: beside the icon, clamped into the hero. */
      const hero = toLayer(g.hero);
      const left = c.x - hero.l > hero.r - c.x;
      const x = clamp(left ? c.x - c.R - GAP - m.w : c.x + c.R + GAP, hero.l + 8, hero.r - m.w - 8);
      const y = clamp(c.y - m.h / 2, hero.t + 8, hero.b + BELOW_HERO - m.h);
      const side = left ? 'r' : 'l';
      const d = clamp(c.y - y, m.h * 0.2, m.h * 0.8);
      p = { stop: here[0], cx: c.x, side, x, y, d, a: { x: left ? x + m.w : x, y: y + d }, length: 0, elbow: false };
    }
    const s = p.s || 1;
    m.root.classList.toggle('is-phone', !!g.phone);
    if (g.phone && s < 1 && !m.phoneType) { m.phoneType = true; keepLegible(m.root, s); }
    m.placed = { x: p.x, y: p.y };
    m.side = p.side;
    m.attach = p.a;
    m.s = s;
    m.frame.style.transform = `translate3d(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px,0)${s !== 1 ? ` scale(${s.toFixed(4)})` : ''}`;
    m.grow.style.transformOrigin = `${((p.a.x - p.x) / s).toFixed(1)}px ${((p.a.y - p.y) / s).toFixed(1)}px`;
    m.frame.dataset.side = p.side;
    return p;
  }

  /* Draws the leader from the icon's present position to the card's fixed attach point. */
  function track(m) {
    if (!m.iconEl || !m.attach) return;
    const c = iconCircle(m.iconEl);
    const pts = route(c, m.attach, m.side);
    const f = (n) => n.toFixed(1);
    let d = `M${f(pts[0].x)} ${f(pts[0].y)}`;
    if (pts.length === 3) {
      const [p0, p1, p2] = pts;
      const r = Math.min(CORNER, (Math.abs(p1.x - p0.x) + Math.abs(p1.y - p0.y)) / 2, (Math.abs(p2.x - p1.x) + Math.abs(p2.y - p1.y)) / 2);
      const u = { x: Math.sign(p1.x - p0.x), y: Math.sign(p1.y - p0.y) };
      const v = { x: Math.sign(p2.x - p1.x), y: Math.sign(p2.y - p1.y) };
      d += `L${f(p1.x - u.x * r)} ${f(p1.y - u.y * r)}Q${f(p1.x)} ${f(p1.y)} ${f(p1.x + v.x * r)} ${f(p1.y + v.y * r)}`;
    }
    const end = pts[pts.length - 1];
    d += `L${f(end.x)} ${f(end.y)}`;
    m.path.setAttribute('d', d);
    m.dot.setAttribute('cx', f(pts[0].x));
    m.dot.setAttribute('cy', f(pts[0].y));
    const horiz = m.side === 'l' || m.side === 'r';
    m.tick.setAttribute('d', horiz ? `M${f(end.x)} ${f(end.y - 5)}v10` : `M${f(end.x - 5)} ${f(end.y)}h10`);
    m.len = routeLength(pts);
    m.elbow = pts.length === 3;
  }

  function emerge(m) {
    m.frame.classList.add('is-in');
    m.root.dataset.state = 'open';
    if (typeof m.def.open === 'function') m.def.open(m.root);
  }

  /* Opens the item's card. stops lists where the icon may stand ({ x: client px, dist: px the strip
     slides to get there }); the return value is the stop the caller should slide the icon to. */
  function open(item, iconEl, stops) {
    if (cur && cur.item.id !== item.id) closeNow(cur);
    const m = ensure(item);
    clearTimeout(m.timer);
    clearTimeout(m.hideTimer);
    closing.delete(m);
    const was = cur === m && m.root.dataset.state === 'open';
    cur = m;
    m.iconEl = iconEl;
    measure(m);
    const p = place(m, iconEl, stops);
    track(m);
    m.frame.classList.add('is-open');
    if (was) return p.stop;
    const reduce = reduceMQ.matches;
    m.lead.classList.toggle('instant', reduce);
    m.frame.classList.toggle('instant', reduce);
    m.lead.getBoundingClientRect();
    m.lead.classList.add('on');
    if (reduce) emerge(m);
    else m.timer = setTimeout(() => emerge(m), EMERGE_DELAY);
    return p.stop;
  }

  function closeNow(m) {
    clearTimeout(m.timer);
    if (m.root.dataset.state === 'open') {
      m.root.dataset.state = 'closed';
      if (typeof m.def.close === 'function') m.def.close(m.root);
    }
    m.frame.classList.remove('is-in');
    m.lead.classList.remove('on');
    closing.add(m);
    clearTimeout(m.hideTimer);
    m.hideTimer = setTimeout(() => { m.frame.classList.remove('is-open'); closing.delete(m); }, CLOSE_MS + 20);
    m.placed = null;
    if (cur === m) cur = null;
  }

  function close() { if (cur) closeNow(cur); }

  /* Follows the icon while the strip slides. */
  function follow() {
    if (cur) track(cur);
    closing.forEach(track);
  }

  function reposition() {
    if (!cur || !cur.iconEl) return;
    measure(cur);
    place(cur, cur.iconEl, null);
    track(cur);
  }

  /* A card link that points at an About sentence scrolls there and highlights it. */
  function highlight(target) {
    const reduce = reduceMQ.matches;
    target.classList.remove('hl', 'hl-static');
    target.getBoundingClientRect();
    target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    target.focus({ preventScroll: true });
    target.classList.add(reduce ? 'hl-static' : 'hl');
    clearTimeout(target.__hlTimer);
    target.__hlTimer = setTimeout(() => target.classList.remove('hl', 'hl-static'), 2500);
  }

  function init(opts) {
    layer = opts.layer;
    svg = layer.querySelector('svg');
    cardBase = layer.dataset.cardBase || '';
    (layer.dataset.cards || '').split(/\s+/).filter(Boolean).forEach((id) => bespoke.add(id));
    geometry = opts.geometry;
    Object.assign(listeners, opts.on || {});
    layer.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const target = document.getElementById(a.getAttribute('href').slice(1));
      if (!target) return;
      if (target.classList.contains('anchor-target')) {
        e.preventDefault();
        if (opts.onNavigate) opts.onNavigate();
        highlight(target);
      } else if (opts.onNavigate) opts.onNavigate();
    });
  }

  window.HeroCards = {
    register,
    host: {
      init,
      load,
      ready,
      open,
      close,
      follow,
      reposition,
      highlight,
      get active() { return cur ? cur.item.id : null; },
      get leaderLength() { return cur ? cur.len : 0; },
      /* The open card's placement, for tests: side of the card the leader meets, leader length, elbow. */
      get placement() { return cur ? { id: cur.item.id, side: cur.side, length: cur.len, elbow: !!cur.elbow, attach: cur.attach } : null; },
      cardRect: () => (cur ? cur.frame.getBoundingClientRect() : null),
      contains: (el) => !!(el && cur && cur.frame.contains(el)),
      frameOf: (id) => (mounted[id] ? mounted[id].frame : null),
    },
  };
})();
