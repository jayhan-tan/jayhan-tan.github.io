/* What each step's drawing does as its gesture progresses. A scene takes its mounted <svg> and returns:
     type        hold | tap | drag | scrub
     set(p)      draw the scene at progress p, 0 to 1
     setActive   (optional) the pointer went down or came up
     point       (optional) the pointer's position on the stage
     drag        (drag only) progress gained by a pointer movement in stage units
     settle      (optional) what plays once the step is complete
   flow.js owns the pointer and decides when a step is done. */
import { PORTAFILTER_X, BASKET_X } from './art.js';
import * as shot from './brew.js';

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const lerp = (a, b, k) => a + (b - a) * k;
/* Progress through the part of a step that runs from a to b. */
const part = (p, a, b) => clamp((p - a) / (b - a));
const easeOut = (k) => 1 - (1 - k) ** 3;
const easeInOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
const grams = (g) => `${g.toFixed(1)} g`;

/* Run fn from 0 to 1 over ms. Under reduced motion it jumps to the end. */
export function tween(ms, fn, ease = easeOut) {
  return new Promise((resolve) => {
    if (reducedMotion() || ms <= 0) {
      fn(1);
      resolve();
      return;
    }
    const start = performance.now();
    const tick = (now) => {
      const k = clamp((now - start) / ms);
      fn(ease(k));
      if (k < 1) requestAnimationFrame(tick);
      else resolve();
    };
    requestAnimationFrame(tick);
  });
}

export const wait = (ms) => new Promise((resolve) => setTimeout(resolve, reducedMotion() ? 0 : ms));

function hexMix(a, b, k) {
  const ch = (hex, i) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  return `rgb(${[0, 1, 2].map((i) => Math.round(lerp(ch(a, i), ch(b, i), k))).join(', ')})`;
}

/* The coffee in a cut-away basket, drawn from a function giving the surface height at u, -1 to 1 across the basket. */
function bed(root, cx) {
  const fill = root.querySelector('.cb-bed');
  const clip = root.querySelector('.cb-bed-clip');
  const top = root.querySelector('.cb-bed-top');
  return (surface) => {
    let line = '';
    for (let i = 0; i <= 40; i++) {
      const u = i / 20 - 1;
      line += `${i ? 'L' : 'M'}${(cx + u * 64).toFixed(1)} ${surface(u).toFixed(1)}`;
    }
    const area = `${line}L${cx + 65} 256L${cx - 65} 256Z`;
    fill.setAttribute('d', area);
    clip.setAttribute('d', area);
    top.setAttribute('d', line);
  };
}

const FLOOR = 254;
const heap = (u) => 234 - 50 * Math.exp(-((u / 0.46) ** 2)) + 2.4 * Math.sin(9 * u) + 1.6 * Math.sin(23 * u + 1);
const level = (u) => 205 + 1.1 * Math.sin(13 * u) + 0.7 * Math.sin(29 * u);
const PUCK = 224;

export const scenes = {
  dose(root, readout) {
    const beans = root.querySelector('.cb-beans');
    const display = root.querySelector('.cb-scale-text');
    return {
      type: 'hold',
      holdMs: 1500,
      autoMs: 800,
      set(p) {
        const weight = shot.DOSE * p;
        beans.setAttribute('transform', `translate(0 ${(62 - 45 * p).toFixed(1)})`);
        display.textContent = grams(weight);
        readout({ scale: grams(weight) });
      },
      setActive(on) {
        root.classList.toggle('is-pouring', on);
      },
    };
  },

  grind(root) {
    const cup = root.querySelector('.cb-gr-cup');
    const beans = root.querySelector('.cb-gr-beans');
    const grounds = root.querySelector('.cb-gr-grounds');
    const body = root.querySelector('.cb-gr-body');
    const lid = root.querySelector('.cb-gr-lid');
    const bellows = root.querySelector('.cb-gr-bellows');
    return {
      type: 'tap',
      runMs: 3000,
      autoMs: 1500,
      set(p) {
        /* the cup rises to the top of the grinder, tips the beans in, then settles under the chute */
        const lift = easeInOut(part(p, 0, 0.22));
        const tip = easeInOut(part(p, 0.22, 0.3)) - easeInOut(part(p, 0.4, 0.46));
        const home = easeInOut(part(p, 0.46, 0.58));
        const x = 96 + 126 * lift + 57 * home;
        const y = 252 - 194 * lift + 167 * home;
        cup.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(115 * tip).toFixed(1)} 34 0)`);
        beans.setAttribute('opacity', (1 - part(p, 0.3, 0.4)).toFixed(2));
        root.classList.toggle('is-tipping', p > 0.29 && p < 0.42);

        const grinding = p > 0.58 && p < 0.9;
        root.classList.toggle('is-grinding', grinding);
        body.setAttribute('transform', grinding && !reducedMotion() ? `translate(${(0.22 * Math.sin(p * 900)).toFixed(2)} 0)` : '');
        grounds.setAttribute('transform', `translate(0 ${(48 - 30 * part(p, 0.6, 0.9)).toFixed(1)})`);

        /* the lid comes off for the beans; at the end two puffs of the bellows clear the chute */
        const open = easeInOut(part(p, 0.08, 0.2)) - easeInOut(part(p, 0.42, 0.52));
        const squash = 1 - 0.3 * Math.sin(part(p, 0.9, 1) * Math.PI * 2) ** 2;
        bellows.setAttribute('transform', `translate(0 161.9) scale(1 ${squash.toFixed(3)}) translate(0 -161.9)`);
        lid.setAttribute('transform', `translate(${(-7 * open).toFixed(1)} ${(-6 * open + 12.4 * (1 - squash)).toFixed(1)}) rotate(${(-16 * open).toFixed(1)} 139 147)`);
      },
    };
  },

  portafilter(root) {
    const cx = PORTAFILTER_X;
    const cup = root.querySelector('.cb-pf-cup');
    const cupFill = root.querySelector('.cb-pf-cupfill');
    const draw = bed(root, cx);
    const place = (p, lift = 0) => {
      /* an arc from the shelf to just above the basket, turning over on the way, then down onto the rim */
      const k = easeInOut(part(p, 0, 0.72));
      const x = (1 - k) ** 2 * 80 + 2 * (1 - k) * k * 150 + k * k * cx;
      const y = (1 - k) ** 2 * 254 + 2 * (1 - k) * k * 40 + k * k * 126 + 18 * easeOut(part(p, 0.72, 1)) - 70 * lift;
      cup.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(180 * k).toFixed(1)})`);
      cup.setAttribute('opacity', (1 - lift).toFixed(2));
    };
    draw(() => FLOOR + 4);
    return {
      type: 'drag',
      autoMs: 900,
      drag: (dx, dy) => (dx - 0.6 * dy) / 250,
      set: (p) => place(p),
      async settle() {
        await tween(380, (k) => {
          draw((u) => lerp(FLOOR + 4, heap(u), k));
          cupFill.setAttribute('opacity', (1 - k).toFixed(2));
        });
        await tween(320, (k) => place(1, k), easeInOut);
      },
    };
  },

  wdt(root) {
    const cx = BASKET_X;
    const tool = root.querySelector('.cb-wdt');
    const clumps = root.querySelector('.cb-clumps');
    const draw = bed(root, cx);
    const spots = [-0.62, -0.38, -0.2, 0.02, 0.24, 0.45, 0.66].map((u, i) => ({ u, r: 4.5 + ((i * 7) % 4) }));
    let at = { x: cx, y: 0 };
    let lean = 0;
    let auto = true;
    const moveTool = (x, wobble) => {
      const tx = clamp(x, cx - 40, cx + 40);
      tool.setAttribute('transform', `translate(${tx.toFixed(1)} ${(198 + wobble).toFixed(1)}) rotate(${lean.toFixed(1)})`);
    };
    return {
      type: 'scrub',
      travel: 400,
      autoMs: 1300,
      set(p) {
        const surface = (u) => lerp(heap(u), level(u), easeOut(p));
        draw(surface);
        clumps.innerHTML = spots
          .map(({ u, r }) => `<circle cx="${(cx + u * 64).toFixed(1)}" cy="${(surface(u) + r * 0.7).toFixed(1)}" r="${(r * (1 - p)).toFixed(1)}"/>`)
          .join('');
        /* with no pointer on the stage the tool stirs itself */
        if (auto) {
          lean = 8 * Math.cos(p * Math.PI * 6);
          moveTool(cx + 36 * Math.sin(p * Math.PI * 6), 2 * Math.sin(p * Math.PI * 12));
        }
      },
      autoplay() {
        auto = true;
      },
      point(next) {
        auto = false;
        lean = clamp((next.x - at.x) * 1.2, -12, 12);
        at = next;
        moveTool(next.x, clamp((next.y - 200) * 0.05, -4, 4));
      },
    };
  },

  tamp(root) {
    const cx = BASKET_X;
    const tamper = root.querySelector('.cb-tamper');
    const draw = bed(root, cx);
    const HOVER = 150;
    let p = 0;
    let face = HOVER;
    let held = false;
    const pressed = () => part(p, 0.3, 1);
    const render = () => {
      draw((u) => lerp(level(u), PUCK, pressed()));
      tamper.setAttribute('transform', `translate(0 ${face.toFixed(1)})`);
    };
    const lift = () => {
      const from = face;
      return tween(240, (k) => {
        if (held) return;
        face = lerp(from, HOVER, k);
        render();
      }, easeInOut);
    };
    return {
      type: 'hold',
      holdMs: 1000,
      autoMs: 700,
      set(next) {
        p = next;
        /* down to the coffee, then into it; the face catches up if the press was let go and taken up again */
        const target = p < 0.3 ? lerp(HOVER, 205, easeInOut(part(p, 0, 0.3))) : lerp(205, PUCK, pressed());
        face = reducedMotion() ? target : face + clamp(target - face, -9, 9);
        render();
      },
      /* letting go lifts the tamper; the coffee stays where it was pressed to */
      setActive(on) {
        held = on;
        if (!on && p < 1) lift();
      },
      async settle() {
        await wait(160);
        held = false;
        await lift();
      },
    };
  },

  lock(root) {
    const pf = root.querySelector('.cb-pf');
    const handle = root.querySelector('.cb-pf-handle');
    return {
      type: 'drag',
      autoMs: 800,
      drag: (dx) => dx / 190,
      set(p) {
        /* slide under the group, rise into it, then turn until it seals */
        const x = -72 * (1 - easeOut(part(p, 0, 0.6)));
        const y = 34 * (1 - easeInOut(part(p, 0.5, 0.85)));
        const turn = part(p, 0.85, 1);
        pf.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
        handle.setAttribute('transform', `translate(92 0) scale(${lerp(1.14, 1, turn).toFixed(3)} 1) translate(-92 0) rotate(${lerp(-9, -5, turn).toFixed(1)} 92 118)`);
      },
      async settle() {
        await tween(160, (k) => pf.setAttribute('transform', `translate(0 ${(-1.5 * Math.sin(k * Math.PI)).toFixed(2)})`));
      },
    };
  },

  cup(root, readout) {
    const glass = root.querySelector('.cb-glass');
    const display = root.querySelector('.cb-scale-text');
    const show = (text) => {
      display.textContent = text;
      readout({ scale: text });
    };
    show(grams(0));
    return {
      type: 'drag',
      autoMs: 700,
      drag: (dx) => -dx / 170,
      set(p) {
        const k = easeInOut(p);
        glass.setAttribute('transform', `translate(${(180 * (1 - k)).toFixed(1)} ${(34 * (1 - k) - 30 * Math.sin(Math.PI * k)).toFixed(1)})`);
      },
      /* the scale reads the glass, then is zeroed */
      async settle() {
        show(grams(86.4));
        await wait(520);
        show(grams(0));
        await wait(200);
      },
    };
  },
};

/* The brew is driven by the clock, not by a gesture: flow.js calls these as the shot runs. */
export function brewScene(root) {
  const lever = root.querySelector('.cb-lever');
  const liquid = root.querySelector('.cb-liquid');
  const crema = root.querySelector('.cb-crema');
  const stream = root.querySelector('.cb-stream');
  const display = root.querySelector('.cb-scale-text');
  let angle = 36;
  return {
    lever(open) {
      const from = angle;
      const to = open ? -30 : 36;
      return tween(220, (k) => {
        angle = lerp(from, to, k);
        lever.setAttribute('transform', `rotate(${angle.toFixed(1)} 207 63)`);
      });
    },
    /* state: idle | infusing | dripping | flowing | stopped */
    draw(weight, state) {
      root.dataset.state = state;
      liquid.setAttribute('transform', `translate(0 ${(50 * (1 - Math.min(weight, shot.GLASS_FULL) / shot.GLASS_FULL)).toFixed(1)})`);
      /* the stream pales as the shot runs long */
      const blond = clamp((weight - 30) / 34);
      stream.setAttribute('stroke', hexMix('#6B3A1F', '#C9925A', blond));
      crema.setAttribute('fill', hexMix('#C58749', '#E3C08C', blond));
      display.textContent = grams(weight);
    },
  };
}
