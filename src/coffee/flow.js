/* The coffee bar dialog: nine steps, one on show at a time. Steps one to seven are a gesture on the drawing or the
   Next button; the brew runs on a clock and is stopped by the visitor; the last step picks a drink and adds it to the tally. */
import './coffee.css';
import coffee from '../data/coffee.json';
import * as art from './art.js';
import * as shot from './brew.js';
import * as tally from './tally.js';
import { scenes, brewScene, tween, wait, reducedMotion } from './scenes.js';

const { ui, steps, readout: readoutCopy, grade: gradeCopy, drinkCard, drinks } = coffee;
const BREW = steps.findIndex((s) => s.id === 'brew');
const DRINK = steps.findIndex((s) => s.id === 'drink');
const SCENE_ART = {
  dose: art.doseScene,
  grind: art.grindScene,
  portafilter: art.portafilterScene,
  wdt: art.wdtScene,
  tamp: art.tampScene,
  lock: art.lockScene,
  cup: art.cupScene,
  brew: art.brewScene,
};

const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key]);
const esc = (text) => String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

let dialog;
let el = {};
/* Each change of step, and each close, starts a new turn; work left over from an earlier turn checks this and stops. */
let turn = 0;
let step = 0;
let auto = null;
let result = null;
const counts = new Map();

function build() {
  dialog.innerHTML =
    '<div class="cb-frame">' +
    '<header class="cb-head">' +
    `<h2 class="cb-brand" id="cb-title">${esc(ui.title)}</h2>` +
    `<ol class="cb-progress" aria-hidden="true">${steps.map(() => '<li></li>').join('')}</ol>` +
    `<button type="button" class="cb-close" aria-label="${esc(ui.close)}">${art.ICONS.close}</button>` +
    '</header>' +
    '<div class="cb-body">' +
    '<div class="cb-figure"><div class="cb-plate"></div><div class="cb-cap"></div></div>' +
    '<div class="cb-text" aria-live="polite"></div>' +
    '</div>' +
    '<footer class="cb-actions"><div class="cb-actions-side"></div><div class="cb-actions-main"></div></footer>' +
    '</div>';
  el = {
    body: dialog.querySelector('.cb-body'),
    plate: dialog.querySelector('.cb-plate'),
    cap: dialog.querySelector('.cb-cap'),
    text: dialog.querySelector('.cb-text'),
    ticks: [...dialog.querySelectorAll('.cb-progress li')],
    foot: dialog.querySelector('.cb-actions'),
    side: dialog.querySelector('.cb-actions-side'),
    main: dialog.querySelector('.cb-actions-main'),
  };
  dialog.querySelector('.cb-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    turn++;
  });
  /* A press on the backdrop lands on the dialog itself. The press must start there too: a drag that begins on the
     drawing and is let go outside the frame also ends in a click on the dialog. */
  let pressedBackdrop = false;
  dialog.addEventListener('pointerdown', (event) => {
    pressedBackdrop = event.target === dialog;
  });
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog && pressedBackdrop) dialog.close();
  });
  bindPointer();
}

/* ---- shared pieces ---- */

function button(label, cls, onClick, icon = '') {
  const node = document.createElement('button');
  node.type = 'button';
  node.className = cls;
  node.innerHTML = `${esc(label)}${icon}`;
  node.addEventListener('click', onClick);
  return node;
}

/* The action bar. Replacing its buttons drops the focus, so the main button takes it: the whole run can be made
   from the keyboard without leaving that button. */
function actions(side, main) {
  el.side.replaceChildren(...side);
  el.main.replaceChildren(...main);
  el.foot.hidden = !side.length && !main.length;
  el.main.querySelector('.cb-next')?.focus({ preventScroll: true });
}

/* Which layout the step uses: a gesture step, the brew, the drink list or the drink card. */
function layout(view) {
  el.body.dataset.view = view;
}

function stepText(index, extra = '') {
  const s = steps[index];
  return (
    `<p class="cb-step">${esc(fill(ui.stepCount, { n: index + 1, total: steps.length }))}</p>` +
    `<h3 class="cb-title">${esc(s.title)}</h3>` +
    `<p class="cb-info">${esc(s.info)}</p>` +
    (s.fact ? `<dl class="cb-fact"><dt>${esc(s.fact.label)}</dt><dd>${esc(s.fact.value)}</dd></dl>` : '') +
    extra
  );
}

function caption(hint, cells = []) {
  el.cap.innerHTML =
    (hint ? `<p class="cb-hint">${art.ICONS.pointer}<span>${esc(hint)}</span></p>` : '') +
    (cells.length
      ? `<dl class="cb-readout">${cells.map((key) => `<div><dt>${esc(readoutCopy[key])}</dt><dd data-read="${key}"></dd></div>`).join('')}</dl>`
      : '');
}

function readout(values) {
  for (const [key, text] of Object.entries(values)) {
    const cell = el.cap.querySelector(`[data-read="${key}"]`);
    if (cell) cell.textContent = text;
  }
}

function progress(index) {
  el.ticks.forEach((tick, i) => {
    tick.classList.toggle('is-done', i < index);
    tick.classList.toggle('is-now', i === index);
  });
}

/* Fade the step out, swap its contents, fade the next one in. */
async function swap(render) {
  const mine = ++turn;
  auto = null;
  gesture = null;
  if (el.body.dataset.shown) {
    el.body.classList.add('is-out');
    await wait(170);
    if (mine !== turn) return;
  }
  render();
  el.body.dataset.shown = 'true';
  el.body.scrollTop = 0;
  void el.body.offsetWidth;
  el.body.classList.remove('is-out');
}

function goTo(index) {
  step = index;
  if (index === BREW) return swap(renderBrew);
  if (index === DRINK) return swap(renderDrinks);
  return swap(() => renderGesture(index));
}

/* ---- steps one to seven: a gesture on the plate, or Next ---- */

let gesture = null;

function renderGesture(index) {
  const s = steps[index];
  const mine = turn;
  progress(index);
  layout('gesture');
  el.plate.innerHTML = SCENE_ART[s.id]();
  el.plate.dataset.gesture = 'true';
  delete el.plate.dataset.brew;
  toggleBrew = null;
  el.plate.classList.remove('is-touched');
  caption(s.hint, s.id === 'dose' || s.id === 'cup' ? ['scale'] : []);
  el.text.innerHTML = stepText(index);

  const scene = scenes[s.id](el.plate.querySelector('svg'), readout);
  let p = 0;
  let done = false;
  scene.set(0);

  const complete = async () => {
    if (done) return;
    done = true;
    scene.setActive?.(false);
    el.plate.classList.add('is-touched');
    await scene.settle?.();
    await wait(420);
    if (mine === turn) goTo(index + 1);
  };
  const advance = (to) => {
    if (done) return;
    p = Math.min(1, Math.max(p, to));
    scene.set(p);
    if (p >= 1) complete();
  };

  gesture = {
    scene,
    get p() {
      return p;
    },
    get done() {
      return done;
    },
    advance,
    run: (ms) => {
      if (gesture.running || done) return;
      gesture.running = true;
      const from = p;
      tween(ms, (k) => mine === turn && advance(from + (1 - from) * k), (k) => k);
    },
  };

  /* Next does the step for the visitor */
  auto = () => {
    if (done || gesture.running) return;
    el.plate.classList.add('is-touched');
    scene.autoplay?.();
    scene.setActive?.(true);
    gesture.run(scene.autoMs);
  };

  actions(
    [button(ui.skipToBrew, 'cb-link', () => goTo(BREW))],
    [button(ui.next, 'btn btn-secondary cb-next', () => auto?.(), art.ICONS.next)],
  );
}

function bindPointer() {
  const plate = el.plate;
  /* A press belongs to the step it began on: `pressed` is that step's gesture, and a press still held when the
     next step appears does nothing there. */
  let pressed = null;
  const live = () => pressed !== null && pressed === gesture && !gesture.done;
  let last = null;
  let travelled = 0;
  let holding = 0;

  /* the pointer in the drawing's own units, whichever framing the scene uses */
  const onStage = (event) => {
    const box = plate.getBoundingClientRect();
    const view = plate.querySelector('svg').viewBox.baseVal;
    return { x: view.x + ((event.clientX - box.left) * view.width) / box.width, y: view.y + ((event.clientY - box.top) * view.height) / box.height };
  };
  const release = () => {
    if (live() && !gesture.running) gesture.scene.setActive?.(false);
    pressed = null;
    cancelAnimationFrame(holding);
  };

  plate.addEventListener('pointerdown', (event) => {
    if (event.button) return;
    if (plate.dataset.brew) {
      toggleBrew?.();
      return;
    }
    if (!gesture || gesture.done || gesture.running) return;
    event.preventDefault();
    plate.setPointerCapture(event.pointerId);
    plate.classList.add('is-touched');
    pressed = gesture;
    travelled = 0;
    last = onStage(event);
    const { scene } = gesture;
    scene.setActive?.(true);
    if (scene.type === 'scrub') scene.point?.(last);
    if (scene.type === 'hold') {
      let before = performance.now();
      const pour = (now) => {
        if (!live()) return;
        gesture.advance(gesture.p + (now - before) / scene.holdMs);
        before = now;
        holding = requestAnimationFrame(pour);
      };
      holding = requestAnimationFrame(pour);
    }
  });

  plate.addEventListener('pointermove', (event) => {
    if (!live()) return;
    const now = onStage(event);
    const dx = now.x - last.x;
    const dy = now.y - last.y;
    const moved = Math.hypot(dx, dy);
    travelled += moved;
    last = now;
    const { scene } = gesture;
    if (scene.type === 'drag') gesture.advance(gesture.p + Math.max(0, scene.drag(dx, dy)));
    if (scene.type === 'scrub') {
      scene.point?.(now);
      gesture.advance(gesture.p + moved / scene.travel);
    }
  });

  plate.addEventListener('pointerup', () => {
    const tapped = live() && gesture.scene.type === 'tap' && travelled < 14;
    release();
    if (tapped) gesture.run(gesture.scene.runMs);
  });
  plate.addEventListener('pointercancel', release);
}

/* ---- step eight: the brew ---- */

let toggleBrew = null;

function renderBrew() {
  const index = BREW;
  const s = steps[index];
  const mine = turn;
  progress(index);
  layout('brew');
  el.plate.innerHTML = SCENE_ART.brew();
  delete el.plate.dataset.gesture;
  el.plate.dataset.brew = 'true';
  el.plate.classList.remove('is-touched');
  caption(s.hint, ['weight', 'time', 'ratio']);
  el.text.innerHTML = stepText(index, '<div class="cb-grade" hidden></div>');

  const scene = brewScene(el.plate.querySelector('svg'));
  const gradeBox = el.text.querySelector('.cb-grade');
  let state = 'idle';
  let started = 0;
  let pace = 1;

  const show = (weight, seconds) => {
    readout({
      weight: fill(readoutCopy.grams, { value: weight.toFixed(1) }),
      time: fill(readoutCopy.seconds, { value: Math.round(seconds) }),
      ratio: fill(readoutCopy.ratioValue, { value: shot.ratioOf(weight).toFixed(1) }),
    });
  };
  const clock = () => ((performance.now() - started) / 1000) * shot.CLOCK_SPEED;
  const startButton = button(ui.start, 'btn btn-primary cb-next', () => toggleBrew());
  const idleActions = () => actions([button(ui.skipToDrinks, 'cb-link', () => goTo(DRINK))], [startButton]);

  const reset = () => {
    state = 'idle';
    result = null;
    gradeBox.hidden = true;
    el.plate.classList.remove('is-touched');
    scene.draw(0, 'idle');
    show(0, 0);
    startButton.textContent = ui.start;
    idleActions();
  };

  const run = () => {
    if (mine !== turn || state !== 'running') return;
    const t = clock();
    const weight = shot.weightAt(t, pace);
    scene.draw(weight, weight > 0.4 ? 'flowing' : t > shot.FIRST_DROPS - 1.5 ? 'dripping' : 'infusing');
    show(weight, t);
    if (weight >= shot.GLASS_FULL) stop();
    else requestAnimationFrame(run);
  };

  const start = () => {
    state = 'running';
    pace = shot.randomPace();
    started = performance.now();
    el.plate.classList.add('is-touched');
    startButton.textContent = ui.stop;
    actions([], [startButton]);
    scene.lever(true);
    requestAnimationFrame(run);
  };

  const stop = async () => {
    state = 'stopping';
    const seconds = clock();
    const atStop = shot.weightAt(seconds, pace);
    const drops = atStop > 0 ? shot.lastDrops(seconds, pace) : 0;
    scene.lever(false);
    actions([], []);
    /* the last drops still land */
    await tween(700, (k) => {
      if (mine !== turn) return;
      scene.draw(atStop + drops * k, k < 1 && drops ? 'dripping' : 'stopped');
      show(atStop + drops * k, seconds);
    });
    if (mine !== turn) return;
    state = 'graded';
    result = shot.grade(atStop + drops, seconds, gradeCopy.bands, gradeCopy.overflow);
    gradeBox.innerHTML = `<p class="cb-grade-line">${esc(fill(gradeCopy.line, result))}</p><p class="cb-grade-note">${esc(result.note)}</p>`;
    gradeBox.hidden = false;
    gradeBox.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
    const onward = button(ui.chooseDrink, 'btn btn-primary cb-next', () => goTo(DRINK), art.ICONS.next);
    actions([button(ui.again, 'cb-link', reset)], [onward]);
  };

  toggleBrew = () => {
    if (mine !== turn) return;
    if (state === 'idle') start();
    else if (state === 'running') stop();
  };
  reset();
}

/* ---- step nine: the drink and the tally ---- */

/* Each drink's count is read once per page; one that could not be read is tried again the next time the dialog opens. */
function loadCounts() {
  drinks
    .filter((drink) => typeof counts.get(drink.id) !== 'number')
    .forEach(async (drink) => {
      counts.set(drink.id, await tally.read(drink.id));
      paintCounts();
    });
}

const known = (id) => typeof counts.get(id) === 'number';
/* "12 made" on the drink list; the bare figure in the tally table, whose heading says what it counts. */
function countText(id, bare) {
  if (!known(id)) return '';
  return bare ? String(counts.get(id)) : fill(drinkCard.made, { count: counts.get(id) });
}

function paintCounts() {
  dialog.querySelectorAll('[data-count]').forEach((node) => {
    node.textContent = countText(node.dataset.count, 'bare' in node.dataset);
  });
  /* with no count to show, the tally table stays off the card */
  dialog.querySelectorAll('.cb-tally-block').forEach((node) => {
    node.hidden = !drinks.some((drink) => known(drink.id));
  });
}

function legend(drink) {
  const kinds = drink.layers.map((layer) => layer.kind).reverse();
  const row = (kind, color) => `<li><i style="background:${color}"></i>${esc(drinkCard.layers[kind])}</li>`;
  return (
    '<ul class="cb-legend">' +
    kinds.map((kind) => row(kind, art.layerFill(kind))).join('') +
    (drink.ice ? `<li><i class="is-ice"></i>${esc(drinkCard.layers.ice)}</li>` : '') +
    '</ul>'
  );
}

function renderDrinks() {
  progress(DRINK);
  layout('drinks');
  delete el.plate.dataset.gesture;
  delete el.plate.dataset.brew;
  toggleBrew = null;
  const espresso = drinks[0];
  const preview = (drink) => {
    el.plate.innerHTML = art.drinkScene(drink);
    el.cap.innerHTML = legend(drink);
  };
  preview(espresso);
  el.text.innerHTML = stepText(
    DRINK,
    (result ? `<p class="cb-shot"><span>${esc(drinkCard.shot)}</span>${esc(fill(gradeCopy.line, result))}</p>` : '') +
      '<ul class="cb-drinks">' +
      drinks
        .map(
          (drink) =>
            `<li><button type="button" class="cb-drink" data-drink="${drink.id}">` +
            `<span class="cb-drink-glyph">${art.drinkGlyph(drink)}</span>` +
            `<span class="cb-drink-name">${esc(drink.name)}</span>` +
            `<span class="cb-drink-count" data-count="${drink.id}">${esc(countText(drink.id))}</span>` +
            '</button></li>',
        )
        .join('') +
      '</ul>',
  );
  el.text.querySelectorAll('.cb-drink').forEach((node) => {
    const drink = drinks.find((d) => d.id === node.dataset.drink);
    node.addEventListener('pointerenter', (event) => event.pointerType === 'mouse' && preview(drink));
    node.addEventListener('focus', () => preview(drink));
    node.addEventListener('click', () => swap(() => renderCard(drink)));
  });
  actions([], []);
  el.text.querySelector('.cb-drink').focus({ preventScroll: true });
}

function renderCard(drink) {
  const mine = turn;
  progress(steps.length);
  layout('card');
  el.plate.innerHTML = art.drinkScene(drink);
  el.cap.innerHTML = legend(drink);
  el.text.innerHTML =
    `<p class="cb-step">${esc(fill(ui.stepCount, { n: steps.length, total: steps.length }))}</p>` +
    `<h3 class="cb-title">${esc(drink.name)}</h3>` +
    `<p class="cb-made is-pending">${esc(drinkCard.pending)}</p>` +
    `<dl class="cb-fact"><dt>${esc(drinkCard.ratio)}</dt><dd>${esc(drink.ratio)}</dd><dt>${esc(drinkCard.milk)}</dt><dd>${esc(drink.milk)}</dd></dl>` +
    '<div class="cb-tally-block">' +
    `<h4 class="cb-tally-title">${esc(drinkCard.tallyTitle)}</h4>` +
    '<ul class="cb-tally">' +
    drinks
      .map((d) => `<li${d.id === drink.id ? ' class="is-mine"' : ''}><span>${esc(d.name)}</span><b data-count="${d.id}" data-bare>${esc(countText(d.id, true))}</b></li>`)
      .join('') +
    '</ul></div>';
  paintCounts();
  const done = button(ui.done, 'btn btn-primary cb-next', () => dialog.close());
  actions([], [button(ui.another, 'btn btn-secondary', restart, art.ICONS.again), done]);

  /* the finished drink is counted once, here and nowhere else */
  const made = el.text.querySelector('.cb-made');
  tally
    .add(drink.id)
    .then((count) => {
      counts.set(drink.id, count);
      paintCounts();
      if (mine !== turn) return;
      made.textContent = count === 1 ? fill(drinkCard.first, { drink: drink.noun }) : fill(drinkCard.nth, { ordinal: shot.ordinal(count), drink: drink.noun });
      made.classList.toggle('is-first', count === 1);
    })
    .catch(() => {
      if (mine !== turn) return;
      made.textContent = drinkCard.failed;
      made.classList.add('is-failed');
    })
    .finally(() => made.classList.remove('is-pending'));
}

function restart() {
  result = null;
  goTo(0);
}

export function open(target) {
  if (!dialog) {
    dialog = target;
    build();
  }
  result = null;
  delete el.body.dataset.shown;
  el.body.classList.remove('is-out');
  dialog.showModal();
  loadCounts();
  goTo(0);
  dialog.querySelector('.cb-next')?.focus({ preventScroll: true });
}
