/* The sea: a strip of icons wider than the hero that wraps round, drifts slowly, pans by drag,
   fades along the outline of the hero text, and opens each item's card through HeroCards.host.
   Transforms only; one rAF loop; paused when the tab is hidden or the hero is off screen. */
(() => {
  'use strict';

  const hero = document.getElementById('hero');
  const field = document.getElementById('field');
  const sea = document.getElementById('sea');
  const dots = field.querySelector('.dots');
  const veil = document.getElementById('veil');
  const portrait = document.getElementById('portrait');
  const host = window.HeroCards.host;
  const DATA = Object.fromEntries((window.HERO_ITEMS || []).map((d) => [d.id, d]));

  const reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
  const phoneMQ = matchMedia('(max-width: 900px)');

  /* Strip layout. build/build.py mirrors ROWS, PHASE, STRIP, MARGIN, TOP and BOTTOM for the scripting-off scatter. */
  const DESKTOP = { rows: 6, strip: 1.6, top: 56, bottom: 52, jitterY: 14 };
  const PHONE = { rows: 4, strip: 2.8, top: 44, bottom: 50, jitterY: 10 };
  const PHASE = [0, 0.5, 0.33, 0.83, 0.67, 0.17];
  const MARGIN = 60;
  const PARALLAX = { near: 1, mid: 0.8 };
  const DOTS_RATE = 0.6;
  const DRIFT = 9;
  const DRIFT_EASE_S = 1.4;
  const FRICTION = 5;
  const MAX_FLING = 900;
  const LIFT = { radius: 90, scale: 0.12 };
  const DRAG_START = 6;
  const CLOSE_DELAY = 180;
  const HOVER_DELAY = 50;
  const SWITCH_DELAY = 90;
  const STICK_RADIUS = 24;
  const FEATHER = 38;
  const FACE = { x0: 0.32, x1: 0.71, y0: 0.08, y1: 0.44 };
  const SILHOUETTE = [[0.34, 0.07], [0.66, 0.07], [0.72, 0.3], [0.7, 0.46], [0.88, 0.52], [1, 0.72], [1, 1], [0, 1], [0, 0.72], [0.12, 0.54], [0.3, 0.46], [0.28, 0.3]];

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const mod = (a, n) => ((a % n) + n) % n;
  const hash = (i, salt) => { const v = Math.sin((i + 1) * 12.9898 + salt * 78.233) * 43758.5453; return v - Math.floor(v); };

  const items = [...sea.querySelectorAll('.item')].map((el, i) => {
    const it = { el, i, d: DATA[el.dataset.id], btn: el.querySelector('.mark'), ju: (hash(i, 1) - 0.5) * 0.04, jy: hash(i, 2) - 0.5, x: 0, y: 0, k: 1, fade: -1, live: null, tf: '' };
    el.__it = it;
    return it;
  });

  let mode = '';
  let cfg = DESKTOP;
  let W = 0;
  let H = 0;
  let S = 1;
  let sigma = FEATHER;
  let edge = new Float32Array(1);
  let poly = [];
  let pRect = { l: 0, t: 0, w: 1, h: 1 };
  let faceBox = { l: 0, r: 0, t: 0, b: 0 };
  let order = [];
  let startedIn = '';

  let off = 0;
  let vel = 0;
  let driftK = 1;
  let panAnim = null;
  let raf = 0;
  let last = 0;
  let onscreen = true;
  let pointer = null;
  let dotsTx = null;

  let active = null;
  let pinned = false;
  let hovered = null;
  let cardHover = false;
  let closeTimer = 0;
  let openTimer = 0;
  let stick = null;
  let approach = null;
  let quietFocus = false;
  let rest = null;

  const drag = { pending: false, on: false, id: 0, x0: 0, y0: 0, off0: 0, samples: [], suppressClick: false };

  /* ---------- the text-shaped fade (as in the round seven hero) ---------- */
  const edgeAt = (y) => {
    if (mode === 'phone') return -1e4;
    const a = Math.max(0, Math.floor(y - 22));
    const b = Math.min(edge.length - 1, Math.ceil(y + 22));
    let m = -1e4;
    for (let i = a; i <= b; i += 2) if (edge[i] > m) m = edge[i];
    return m;
  };
  const fadeAt = (x, y) => (mode === 'phone' ? 1 : smooth(edgeAt(y) + sigma * 0.3, edgeAt(y) + sigma * 2, x));
  const inPoly = (x, y) => {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i];
      const [xj, yj] = poly[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  };
  const behind = (x, y) => inPoly((x - pRect.l) / pRect.w, (y - pRect.t) / pRect.h);

  function textClientRects() {
    const out = [];
    hero.querySelectorAll('.hello, .h1-line, .intro').forEach((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      [...range.getClientRects()].forEach((r) => { if (r.width > 2 && r.height > 2) out.push(r); });
    });
    hero.querySelectorAll('.btn').forEach((el) => out.push(el.getBoundingClientRect()));
    return out;
  }

  function buildVeil(fr) {
    veil.setAttribute('width', W);
    veil.setAttribute('height', H);
    veil.setAttribute('viewBox', `0 0 ${W} ${H}`);
    edge = new Float32Array(Math.ceil(H) + 2).fill(-1e4);
    if (mode === 'phone') { veil.replaceChildren(); return; }
    const rects = textClientRects().map((r) => ({ r: r.right - fr.left, t: r.top - fr.top, b: r.bottom - fr.top }));
    const pad = sigma * 2;
    const vpad = sigma * 1.1;
    let top = rects[0];
    let bottom = rects[0];
    rects.forEach((q) => { if (q.t < top.t) top = q; if (q.b > bottom.b) bottom = q; });
    const floor = sigma * 2.4;
    const shapes = rects.map((q) => ({ r: Math.max(q.r + pad, floor), t: q === top ? -400 : q.t - vpad, b: q === bottom ? H + 400 : q.b + vpad }));
    shapes.forEach((q) => {
      for (let y = Math.max(0, Math.floor(q.t)); y <= Math.min(edge.length - 1, Math.ceil(q.b)); y++) if (q.r > edge[y]) edge[y] = q.r;
    });
    const fp = sigma * 5;
    veil.innerHTML = `<defs><filter id="veil-blur" filterUnits="userSpaceOnUse" x="${-fp}" y="${-fp}" width="${W + 2 * fp}" height="${H + 2 * fp}"><feGaussianBlur stdDeviation="${sigma}"/></filter></defs>` +
      `<g filter="url(#veil-blur)" fill="#FAF9F5">${shapes.map((q) => `<rect x="${-fp}" y="${q.t}" width="${q.r + fp}" height="${q.b - q.t}"/>`).join('')}</g>`;
  }

  /* ---------- layout ---------- */
  function layout() {
    mode = phoneMQ.matches ? 'phone' : 'desktop';
    cfg = mode === 'phone' ? PHONE : DESKTOP;
    sigma = mode === 'phone' ? 0 : FEATHER;
    const fr = field.getBoundingClientRect();
    const hr = hero.getBoundingClientRect();
    W = fr.width;
    H = fr.height;
    const prevS = S;
    S = Math.max(cfg.strip * hr.width, W + 2 * MARGIN + 200);
    off *= S / prevS;
    const pr = portrait.getBoundingClientRect();
    pRect = { l: pr.left - fr.left, t: pr.top - fr.top, w: pr.width || 1, h: pr.height || 1 };
    poly = SILHOUETTE;
    faceBox = { l: pRect.l + FACE.x0 * pRect.w, r: pRect.l + FACE.x1 * pRect.w, t: pRect.t + FACE.y0 * pRect.h, b: pRect.t + FACE.y1 * pRect.h };
    buildVeil(fr);

    const perRow = new Array(cfg.rows).fill(0);
    items.forEach((it) => { perRow[it.i % cfg.rows]++; });
    const step = (H - cfg.top - cfg.bottom) / (cfg.rows - 1);
    items.forEach((it) => {
      const row = it.i % cfg.rows;
      const k = Math.floor(it.i / cfg.rows);
      it.row = row;
      it.tier = row % 2 ? 'mid' : 'near';
      it.el.dataset.tier = it.tier;
      it.par = PARALLAX[it.tier];
      it.u = mod((k + PHASE[row % PHASE.length]) / perRow[row] + it.ju, 1) * S;
      it.baseY = cfg.top + row * step + it.jy * cfg.jitterY;
      it.tf = '';
      it.fade = -1;
    });
    order = [...items].sort((a, b) => a.u - b.u);
    if (startedIn !== mode) { off = fullestOffset(); startedIn = mode; }
    if (reduceMQ.matches) { vel = 0; driftK = 0; }
    render(0, true);
    start();
  }

  /* The starting position: the offset that shows the most icons clear of the fade, his figure and the edges. */
  function fullestOffset() {
    const r = 22;
    let best = { off: 0, score: -1 };
    for (let o = 0; o < S; o += 12) {
      let score = 0;
      for (const it of items) {
        const x = screenX(it, o);
        const y = it.baseY;
        if (x < 0 || x > W) continue;
        if (x > W - 40) { score -= 0.5; continue; }
        if (behind(x, y) || behind(x - r, y) || behind(x + r, y)) continue;
        const f = fadeAt(x, y);
        if (f >= 0.95) score += 1;
        else if (f > 0.05) score -= 0.25;
      }
      if (score > best.score) best = { off: o, score };
    }
    return best.off;
  }

  /* ---------- per-frame ---------- */
  function screenX(it, o) { return mod(it.u - o * it.par, S) - MARGIN; }

  function render(dt, force) {
    const r = mode === 'phone' ? 19 : 20;
    const ease = reduceMQ.matches || !dt ? 1 : Math.min(1, dt * 14);
    for (const it of items) {
      const x = screenX(it, off);
      const y = it.baseY;
      it.x = x;
      it.y = y;
      const visible = x > -40 && x < W + 40;
      let f = visible ? fadeAt(x, y) : 0;
      const hidden = behind(x, y) || behind(x - r, y) || behind(x + r, y);
      const live = visible && f >= 0.55 && !hidden;
      if (it.tier === 'mid') f *= 0.9;
      let target = 1;
      if (it === active || it === hovered) target = 1 + LIFT.scale;
      else if (pointer && live && !drag.on) {
        const d = Math.hypot(pointer.x - x, pointer.y - y);
        if (d < LIFT.radius) target = 1 + LIFT.scale * smooth(0, 1, 1 - d / LIFT.radius);
      }
      it.k += (target - it.k) * ease;
      if (Math.abs(target - it.k) < 0.001) it.k = target;
      if (!visible && !force && !it.wasVisible) continue;
      it.wasVisible = visible;
      const tf = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)${it.k !== 1 ? ` scale(${it.k.toFixed(3)})` : ''}`;
      if (tf !== it.tf) { it.tf = tf; it.el.style.transform = tf; }
      if (Math.abs(f - it.fade) > 0.004) { it.fade = f; it.el.style.opacity = f.toFixed(3); }
      if (live !== it.live) { it.live = live; it.el.classList.toggle('off', !live); }
      if (force) it.el.classList.add('placed');
    }
    const tx = -mod(off * DOTS_RATE, 100);
    if (tx !== dotsTx) { dotsTx = tx; dots.style.transform = `translate3d(${tx.toFixed(1)}px,0,0)`; }
  }

  function frame(ts) {
    raf = requestAnimationFrame(frame);
    const dt = last ? Math.min(0.05, (ts - last) / 1000) : 0;
    last = ts;
    const reduce = reduceMQ.matches;
    const moved = off;
    if (drag.on) {
      driftK = 0;
    } else if (panAnim) {
      const t = clamp((ts - panAnim.t0) / panAnim.dur, 0, 1);
      off = panAnim.from + (panAnim.to - panAnim.from) * (1 - (1 - t) ** 3);
      if (t >= 1) panAnim = null;
      driftK = 0;
    } else if (vel && !reduce) {
      off += vel * dt;
      vel *= Math.exp(-FRICTION * dt);
      if (Math.abs(vel) < 4) vel = 0;
      driftK = 0;
    } else if (active || reduce) {
      driftK = 0;
    } else {
      driftK = Math.min(1, driftK + dt / DRIFT_EASE_S);
      off += DRIFT * smooth(0, 1, driftK) * dt;
    }
    render(dt, false);
    if (off !== moved) host.follow();
  }

  function start() {
    if (raf || document.hidden || !onscreen) return;
    last = 0;
    raf = requestAnimationFrame(frame);
  }
  function stop() { cancelAnimationFrame(raf); raf = 0; }

  /* ---------- cards ---------- */
  /* Where the item's icon may stand with a card open: clear of the fade, his figure and the edges.
     Each stop carries the strip offset that puts the icon there and how far the icon travels. */
  function stops(it) {
    const fr = field.getBoundingClientRect();
    const r = 30;
    const lo = (mode === 'phone' ? 12 : edgeAt(it.baseY) + sigma * 2.6) + r;
    const hi = W - 44;
    const clear = (x) => x >= lo && x <= hi && !behind(x, it.baseY) && !behind(x - r, it.baseY) && !behind(x + r, it.baseY);
    const out = [];
    if (it.live && it.fade > 0.85 && clear(it.x)) out.push({ x: fr.left + it.x, to: off, dist: 0 });
    const period = S / it.par;
    for (let x = lo; x <= hi; x += 12) {
      if (!clear(x)) continue;
      const raw = (it.u - x - MARGIN) / it.par;
      const to = raw + Math.round((off - raw) / period) * period;
      out.push({ x: fr.left + x, to, dist: Math.abs(to - off) * it.par });
    }
    return out;
  }

  /* On a phone the card sits under the field; scroll just far enough to show it, keeping the icon on screen. */
  function showCardOnPhone(it) {
    const r = host.cardRect();
    if (!r) return;
    const by = Math.min(r.bottom - window.innerHeight + 12, it.el.getBoundingClientRect().top - 72);
    if (by > 0) window.scrollBy({ top: by, behavior: reduceMQ.matches ? 'auto' : 'smooth' });
  }

  /* Opens the item's card. When the icon has no room for a card where it is, the strip slides to
     the nearest spot that has, and the card stays open although the icon has left the pointer. */
  function openCard(it, byPointer) {
    clearTimeout(closeTimer);
    if (active === it) return;
    if (active) active.el.classList.remove('on');
    active = it;
    it.el.classList.add('on');
    sea.classList.add('has-open');
    vel = 0;
    stick = null;
    const at = byPointer && pointer ? { x: pointer.cx, y: pointer.cy } : null;
    if (host.ready(it.d.id)) showCard(it, at);
    else {
      /* The card's code is fetched on its first open; the previous card closes meanwhile. */
      host.close();
      host.load(it.d.id).then(() => { if (active === it) showCard(it, at); });
    }
  }
  function showCard(it, at) {
    const stop = host.open(it.d, it.el, stops(it));
    if (mode === 'phone') showCardOnPhone(it);
    if (!stop || !(stop.dist > 1)) return;
    if (at) stick = at;
    if (reduceMQ.matches) { off = stop.to; panAnim = null; render(0, true); host.follow(); }
    else panAnim = { from: off, to: stop.to, t0: performance.now(), dur: clamp(220 + stop.dist * 0.3, 240, 420) };
  }
  function closeCard() {
    clearTimeout(closeTimer);
    if (!active) return;
    active.el.classList.remove('on');
    sea.classList.remove('has-open');
    active = null;
    pinned = false;
    cardHover = false;
    stick = null;
    approach = null;
    host.close();
  }
  /* Leaving the icon allows time to travel the length of the leader to the card; leaving the card does not. */
  function scheduleClose(travel) {
    clearTimeout(closeTimer);
    const delay = travel ? clamp(CLOSE_DELAY + host.leaderLength * 0.9, CLOSE_DELAY, 700) : CLOSE_DELAY;
    approach = travel ? { d: Infinity, delay } : null;
    closeTimer = setTimeout(() => {
      approach = null;
      if (!active || pinned || hovered === active || cardHover || stick) return;
      const f = document.activeElement;
      if (f && (f === active.btn || host.contains(f))) return;
      closeCard();
    }, delay);
  }
  /* A pointer that keeps closing in on the open card is on its way there, so the card waits. */
  function distanceToCard(x, y) {
    const r = host.cardRect();
    if (!r) return Infinity;
    return Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
  }
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || !active || pinned) return;
    if (stick) {
      if (Math.hypot(e.clientX - stick.x, e.clientY - stick.y) < STICK_RADIUS) return;
      stick = null;
      if (hovered !== active && !cardHover) scheduleClose(true);
    }
    if (!approach) return;
    const d = distanceToCard(e.clientX, e.clientY);
    if (d < approach.d - 2) {
      const delay = approach.delay;
      scheduleClose(true);
      approach = { d, delay };
    }
  });

  /* His silhouette as horizontal bands (client rects), for card placement. */
  function bodyBands(fr) {
    const out = [];
    const step = 14;
    for (let y = pRect.t; y < pRect.t + pRect.h; y += step) {
      const v = (y + step / 2 - pRect.t) / pRect.h;
      let lo = 1;
      let hi = 0;
      for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const [xi, yi] = poly[i];
        const [xj, yj] = poly[j];
        if (yi > v !== yj > v) { const u = ((xj - xi) * (v - yi)) / (yj - yi) + xi; lo = Math.min(lo, u); hi = Math.max(hi, u); }
      }
      if (hi <= lo) continue;
      const l = fr.left + pRect.l + lo * pRect.w;
      const r = fr.left + pRect.l + hi * pRect.w;
      const t = fr.top + y;
      out.push({ left: l, right: r, top: t, bottom: t + step, width: r - l, height: step });
    }
    return out;
  }

  host.init({
    layer: document.getElementById('card-layer'),
    geometry: () => {
      const fr = field.getBoundingClientRect();
      const e = mode === 'phone' ? 0 : Math.max(0, edgeAt(H * 0.5) + sigma * 2);
      return {
        phone: mode === 'phone',
        hero: hero.getBoundingClientRect(),
        open: { left: fr.left + e, right: fr.right, top: fr.top, bottom: fr.bottom, width: fr.width - e, height: fr.height },
        face: { left: fr.left + faceBox.l, right: fr.left + faceBox.r, top: fr.top + faceBox.t, bottom: fr.top + faceBox.b, width: faceBox.r - faceBox.l, height: faceBox.b - faceBox.t },
        body: bodyBands(fr),
        texts: mode === 'phone' ? [] : textClientRects(),
        soft: [...document.querySelectorAll('.hint, #about .sec-head, #about p')].map((n) => n.getBoundingClientRect()),
      };
    },
    on: {
      enter: () => { cardHover = true; stick = null; approach = null; clearTimeout(closeTimer); },
      leave: () => { cardHover = false; scheduleClose(); },
      focusout: (item, to) => { if (!(to && to.closest && to.closest('.item'))) scheduleClose(); },
    },
    onNavigate: () => closeCard(),
  });

  /* ---------- pointer: hover, proximity, click ---------- */
  sea.addEventListener('mousedown', (e) => { if (e.target.closest('.mark')) e.preventDefault(); });

  /* While the strip slides under a resting pointer, the browser reports icons passing beneath it;
     those are not the pointer's doing. */
  const passive = (e) => !!panAnim || [stick, rest].some((q) => q && Math.hypot(e.clientX - q.x, e.clientY - q.y) < 4);

  sea.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse' || drag.on || vel || passive(e)) return;
    const el = e.target.closest('.item');
    if (!el || el.classList.contains('off')) return;
    const it = el.__it;
    hovered = it;
    if (pinned && active !== it) return;
    clearTimeout(openTimer);
    if (active === it) { clearTimeout(closeTimer); return; }
    openTimer = setTimeout(() => { if (hovered === it && !drag.on && !(pinned && active !== it)) openCard(it, true); }, active ? SWITCH_DELAY : HOVER_DELAY);
  });
  sea.addEventListener('pointerout', (e) => {
    if (e.pointerType !== 'mouse') return;
    const el = e.target.closest('.item');
    if (!el || el.contains(e.relatedTarget)) return;
    if (hovered === el.__it) hovered = null;
    clearTimeout(openTimer);
    if (!passive(e)) scheduleClose(true);
  });

  field.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const fr = field.getBoundingClientRect();
    pointer = { x: e.clientX - fr.left, y: e.clientY - fr.top, cx: e.clientX, cy: e.clientY };
    if (rest && !drag.on && Math.hypot(e.clientX - rest.x, e.clientY - rest.y) >= 4) rest = null;
  });
  field.addEventListener('pointerleave', () => { pointer = null; });

  field.addEventListener('click', (e) => {
    if (drag.suppressClick) { e.preventDefault(); e.stopPropagation(); drag.suppressClick = false; return; }
    const el = e.target.closest('.item');
    /* A click where the icon stood before the strip slid still means that icon. */
    if (active && !pinned && passive(e) && !(el && el.__it === active)) { pinned = true; stick = null; return; }
    if (!el || el.classList.contains('off')) { closeCard(); return; }
    const it = el.__it;
    if (active === it && pinned) { closeCard(); return; }
    clearTimeout(openTimer);
    openCard(it, e.detail > 0);
    pinned = true;
    stick = null;
  }, true);

  document.addEventListener('pointerdown', (e) => {
    if (!active) return;
    if (e.target.closest('.item') || host.contains(e.target)) return;
    if (field.contains(e.target)) return;
    closeCard();
  });

  /* ---------- drag to pan ---------- */
  field.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || !e.isPrimary) return;
    drag.pending = true;
    drag.on = false;
    drag.id = e.pointerId;
    drag.x0 = e.clientX;
    drag.y0 = e.clientY;
    drag.off0 = off;
    drag.samples = [[performance.now(), e.clientX]];
    drag.onItem = !!e.target.closest('.item');
  });
  field.addEventListener('pointermove', (e) => {
    if (!drag.pending || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x0;
    const dy = e.clientY - drag.y0;
    if (!drag.on) {
      if (Math.abs(dx) < DRAG_START && Math.abs(dy) < DRAG_START) return;
      if (Math.abs(dy) > Math.abs(dx)) { if (e.pointerType !== 'mouse') drag.pending = false; return; }
      drag.on = true;
      field.setPointerCapture(e.pointerId);
      field.classList.add('dragging');
      closeCard();
      hovered = null;
      vel = 0;
      panAnim = null;
      drag.x0 = e.clientX;
      drag.off0 = off;
    }
    off = drag.off0 - (e.clientX - drag.x0);
    const now = performance.now();
    drag.samples.push([now, e.clientX]);
    while (drag.samples.length > 2 && now - drag.samples[0][0] > 90) drag.samples.shift();
    if (!raf) render(0, false);
  });
  function endDrag(e, cancelled) {
    if (e.pointerId !== drag.id) return;
    if (drag.on) {
      const [t0, x0] = drag.samples[0];
      const dt = (performance.now() - t0) / 1000;
      vel = !cancelled && !reduceMQ.matches && dt > 0.005 ? clamp(-(e.clientX - x0) / dt, -MAX_FLING, MAX_FLING) : 0;
      if (performance.now() - drag.samples[drag.samples.length - 1][0] > 100) vel = 0;
      driftK = 0;
      rest = { x: e.clientX, y: e.clientY };
      drag.suppressClick = !cancelled;
      setTimeout(() => { drag.suppressClick = false; }, 0);
      field.classList.remove('dragging');
      if (field.hasPointerCapture(e.pointerId)) field.releasePointerCapture(e.pointerId);
    }
    drag.on = false;
    drag.pending = false;
  }
  field.addEventListener('pointerup', (e) => endDrag(e, false));
  field.addEventListener('pointercancel', (e) => endDrag(e, true));
  field.addEventListener('dragstart', (e) => e.preventDefault());

  /* ---------- keyboard: a roving-tabindex list ---------- */
  sea.addEventListener('focusin', (e) => {
    const el = e.target.closest('.item');
    if (!el) return;
    const it = el.__it;
    items.forEach((o) => { o.btn.tabIndex = o === it ? 0 : -1; });
    if (quietFocus) return;
    if (pinned && active !== it) pinned = false;
    openCard(it);
  });
  sea.addEventListener('focusout', (e) => {
    if (!e.target.closest('.item')) return;
    if (host.contains(e.relatedTarget)) return;
    scheduleClose();
  });
  sea.addEventListener('keydown', (e) => {
    const el = e.target.closest('.item');
    if (!el) return;
    const i = order.indexOf(el.__it);
    const move = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    let next = null;
    if (move) next = order[(i + move + order.length) % order.length];
    else if (e.key === 'Home') next = order[0];
    else if (e.key === 'End') next = order[order.length - 1];
    if (next) { e.preventDefault(); next.btn.focus({ preventScroll: true }); }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !active) return;
    const back = host.contains(document.activeElement) ? active.btn : null;
    closeCard();
    if (back) { quietFocus = true; back.focus({ preventScroll: true }); quietFocus = false; }
  });

  /* ---------- lifecycle ---------- */
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else start(); });
  new IntersectionObserver(([en]) => { onscreen = en.isIntersecting; if (onscreen) start(); else stop(); }).observe(hero);
  new ResizeObserver(() => { layout(); host.reposition(); }).observe(hero);
  reduceMQ.addEventListener('change', layout);
  phoneMQ.addEventListener('change', layout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { layout(); host.reposition(); });

  items.forEach((it, i) => { it.btn.tabIndex = i === 0 ? 0 : -1; });
  layout();
})();
