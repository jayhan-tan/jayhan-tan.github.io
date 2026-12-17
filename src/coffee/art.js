/* The coffee bar's drawings, in the hero cards' flat style and palette. Every scene shares one 480 by 340 stage:
   a tiled wall and a walnut shelf. The scenes are static markup; scenes.js moves their parts. */

/* The whole stage, and the closer framings used where the work is small. All share the plate's proportions. */
const WIDE = '0 0 480 340';
const CLOSE = '70 86 340 240.8';
const NEAR_BASKET = '52 72 360 255';
const NEAR_TAMPER = '44 58 380 269.2';
const NEAR_GLASS = '96 118 288 204';

const svg = (inner, view = WIDE) =>
  `<svg class="cb-art" viewBox="${view}" aria-hidden="true" focusable="false">${inner}</svg>`;

const WALL =
  '<rect width="480" height="340" fill="#FBF8EF"/>' +
  '<path d="M0 132h480" stroke="#DDD4BF"/>' +
  '<path d="M0 174h480M0 216h480M0 258h480M40 132v42M120 132v42M200 132v42M280 132v42M360 132v42M440 132v42M80 174v42M160 174v42M240 174v42M320 174v42M400 174v42M40 216v42M120 216v42M200 216v42M280 216v42M360 216v42M440 216v42M80 258v42M160 258v42M240 258v42M320 258v42M400 258v42" stroke="#ECE5D3"/>' +
  '<path d="M60 318h34l-24 22H60zM420 318h-34l24 22h10z" fill="#55524A"/>' +
  '<rect x="-4" y="300" width="488" height="18" rx="3" fill="#9A6E42"/>' +
  '<rect x="-4" y="300" width="488" height="11" rx="3" fill="#B98A5A"/>';

/* A pulsing ring over the part to touch. */
const cue = (x, y) => `<circle class="cb-cue" cx="${x}" cy="${y}" r="17"/>`;

/* Flat black brew scale with a lit display. */
const scale = (x, y, w) =>
  `<g transform="translate(${x} ${y})">` +
  `<rect width="${w}" height="22" rx="5" fill="#2A2624"/>` +
  `<rect x="6" y="3" width="${w - 12}" height="3" rx="1.5" fill="#4A4541"/>` +
  `<rect x="${w / 2 - 31}" y="8" width="62" height="11" rx="2" fill="#141413"/>` +
  `<text class="cb-scale-text" x="${w / 2}" y="16.700" text-anchor="middle">0.0 g</text>` +
  '</g>';

/* 1. Dose: a dosing cup on the scale and a bag of beans held over it. */
export function doseScene() {
  return svg(
    '<defs><clipPath id="cb-clip-dose"><path d="M1 0h54l-4.900 55.500a5 5 0 0 1-5 4.500H10.900a5 5 0 0 1-5-4.500z"/></clipPath></defs>' +
    WALL +
    scale(155, 278, 170) +
    '<g transform="translate(212 216)">' +
    '<path d="M0 0h56l-5 56a6 6 0 0 1-6 6H11a6 6 0 0 1-6-6z" fill="#FAF9F5" fill-opacity=".8"/>' +
    '<g clip-path="url(#cb-clip-dose)"><g class="cb-beans" transform="translate(0 62)">' +
    '<rect y="4" width="56" height="62" fill="#46271A"/>' +
    '<g fill="#46271A"><ellipse cx="5" cy="4" rx="7" ry="4.500"/><ellipse cx="17" cy="3" rx="7" ry="4.500"/><ellipse cx="29" cy="4" rx="7" ry="4.500"/><ellipse cx="41" cy="3" rx="7" ry="4.500"/><ellipse cx="52" cy="4" rx="7" ry="4.500"/></g>' +
    '<g fill="#6B3A1F"><ellipse cx="12" cy="13" rx="5" ry="3.200" transform="rotate(-20 12 13)"/><ellipse cx="34" cy="11" rx="5" ry="3.200" transform="rotate(25 34 11)"/><ellipse cx="46" cy="21" rx="5" ry="3.200" transform="rotate(-35 46 21)"/><ellipse cx="22" cy="24" rx="5" ry="3.200" transform="rotate(15 22 24)"/><ellipse cx="36" cy="33" rx="5" ry="3.200" transform="rotate(-10 36 33)"/><ellipse cx="14" cy="36" rx="5" ry="3.200" transform="rotate(40 14 36)"/></g>' +
    '</g></g>' +
    '<path d="M0 0h56l-5 56a6 6 0 0 1-6 6H11a6 6 0 0 1-6-6z" fill="none" stroke="#A39F95" stroke-width="1.500"/>' +
    '<path d="M8 6l3.500 44" stroke="#FAF9F5" stroke-opacity=".7" stroke-width="3" stroke-linecap="round"/>' +
    '</g>' +
    '<g class="cb-fall" fill="#46271A"><ellipse cx="229" cy="186" rx="3.400" ry="2.300"/><ellipse cx="236" cy="184" rx="3.400" ry="2.300"/><ellipse cx="232" cy="188" rx="3.400" ry="2.300"/><ellipse cx="240" cy="186" rx="3.400" ry="2.300"/><ellipse cx="234" cy="185" rx="3.400" ry="2.300"/></g>' +
    '<g class="cb-bag">' +
    '<rect x="-32" width="64" height="94" rx="5" fill="#C9A27A"/>' +
    '<rect x="20" width="12" height="94" rx="5" fill="#B38B5F"/>' +
    '<rect x="-32" width="64" height="12" rx="3" fill="#A87F52"/>' +
    '<rect x="-19" y="34" width="34" height="32" rx="2" fill="#FAF9F5"/>' +
    '<ellipse cx="-2" cy="50" rx="6" ry="8.500" fill="#6B3A1F"/><path d="M-2 42c3 4-3 11 0 16" stroke="#FAF9F5" stroke-width="1.300" fill="none" stroke-linecap="round"/>' +
    '</g>' +
    cue(240, 150),
    CLOSE,
  );
}

/* The DF54: a black cylinder leaning forwards over its dosing cup, with a silver collar, a dial ring, bellows and a wooden lid.
   Drawn in the coffee-bar hero card's coordinates and scaled up. */
const GRINDER =
  '<g transform="translate(250 300) scale(2.500) translate(-141 -236)">' +
  '<rect x="112" y="229" width="60" height="7" rx="3.500" fill="#1E1C1A"/>' +
  '<path d="M150 226.500h20" stroke="#1E1C1A" stroke-width="2.600" stroke-linecap="round"/>' +
  '<g transform="translate(-2 0) rotate(6 139 229)"><g class="cb-gr-body">' +
  '<path d="M151 186l11 3.500-2 12.500h-9z" fill="#1E1C1A"/>' +
  '<path d="M126 177h26v50a3 3 0 0 1-3 3h-20a3 3 0 0 1-3-3z" fill="#2A2624"/>' +
  '<path d="M130 182v40" stroke="#4A4541" stroke-width="3" stroke-linecap="round"/>' +
  '<circle cx="141" cy="217" r="3" fill="#DAD6CC" stroke="#8E8A80"/>' +
  '<rect x="124.500" y="171" width="29" height="6.500" rx="1.500" fill="#DAD6CC"/><rect x="124.500" y="171" width="29" height="2" rx="1" fill="#F0EDE6"/>' +
  '<rect x="123.500" y="163.500" width="31" height="7.500" rx="1.500" fill="#2A2624"/>' +
  '<path d="M128 167.200h1.800M133.500 167.200h1.800M139 167.200h1.800M144.500 167.200h1.800M150 167.200h1.800" stroke="#FAF9F5" stroke-width="1.300"/>' +
  '<rect x="125.500" y="161.500" width="27" height="2" fill="#C8C4BA"/>' +
  '<g class="cb-gr-top">' +
  '<g class="cb-gr-bellows"><rect x="126" y="157.500" width="26" height="4.400" rx="2.200" fill="#2A2624"/><rect x="127.500" y="153.500" width="23" height="4.400" rx="2.200" fill="#3A3633"/><rect x="126" y="149.500" width="26" height="4.400" rx="2.200" fill="#2A2624"/></g>' +
  '<g class="cb-gr-lid"><rect x="125" y="144" width="28" height="6" rx="2.500" fill="#C99A5B"/><rect x="127" y="145" width="24" height="1.600" rx=".8" fill="#DDB57C"/></g>' +
  '</g>' +
  '</g></g>' +
  '</g>';

/* 2. Grind: the dose goes in at the top and comes out of the chute into the same cup. */
export function grindScene() {
  return svg(
    '<defs><clipPath id="cb-clip-catch"><path d="M1 0h32l-3.400 43a4 4 0 0 1-4 4H8.400a4 4 0 0 1-4-4z"/></clipPath></defs>' +
    WALL +
    GRINDER +
    '<path class="cb-gr-stream" d="M294 222v44" stroke="#6B3A1F" stroke-width="4" stroke-linecap="round" stroke-dasharray="3 6"/>' +
    '<g class="cb-gr-pour" fill="#46271A"><ellipse cx="258" cy="62" rx="3.200" ry="2.200"/><ellipse cx="263" cy="58" rx="3.200" ry="2.200"/><ellipse cx="254" cy="66" rx="3.200" ry="2.200"/></g>' +
    '<g class="cb-gr-cup" transform="translate(96 252)">' +
    '<path d="M0 0h34l-3.500 43a5 5 0 0 1-5 5H8.500a5 5 0 0 1-5-5z" fill="#FAF9F5" fill-opacity=".8"/>' +
    '<g clip-path="url(#cb-clip-catch)">' +
    '<g class="cb-gr-beans"><rect y="20" width="34" height="30" fill="#46271A"/><g fill="#46271A"><ellipse cx="5" cy="20" rx="5.500" ry="3.500"/><ellipse cx="14" cy="19" rx="5.500" ry="3.500"/><ellipse cx="23" cy="20" rx="5.500" ry="3.500"/><ellipse cx="31" cy="19" rx="5.500" ry="3.500"/></g><g fill="#6B3A1F"><ellipse cx="10" cy="29" rx="4" ry="2.500" transform="rotate(-20 10 29)"/><ellipse cx="23" cy="33" rx="4" ry="2.500" transform="rotate(25 23 33)"/></g></g>' +
    '<g class="cb-gr-grounds" transform="translate(0 48)"><rect width="34" height="48" fill="#6B3A1F"/><path d="M0 0c6-4 11 2 17-1s11-3 17 1v4H0z" fill="#8A5530"/></g>' +
    '</g>' +
    '<path d="M0 0h34l-3.500 43a5 5 0 0 1-5 5H8.500a5 5 0 0 1-5-5z" fill="none" stroke="#A39F95" stroke-width="1.500"/>' +
    '<path d="M6 5l2.500 33" stroke="#FAF9F5" stroke-opacity=".7" stroke-width="2.400" stroke-linecap="round"/>' +
    '</g>' +
    cue(246, 250)
  );
}

/* The basket's inside, as a path, and the same outline carried upwards so that a heap can rise above the rim. */
const cavity = (cx, top) => `M${cx - 65} ${top}h130v${254 - 10 - top}a10 10 0 0 1-10 10h-110a10 10 0 0 1-10-10z`;

function speckles(cx) {
  let seed = 7;
  const next = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  let out = '';
  for (let i = 0; i < 46; i++) {
    out += `<circle cx="${(cx - 60 + next() * 120).toFixed(1)}" cy="${(184 + next() * 68).toFixed(1)}" r="${(0.8 + next() * 0.9).toFixed(1)}"/>`;
  }
  return out;
}

/* A portafilter on a tamping station, its basket cut away to show the coffee. */
function portafilter(cx) {
  return (
    `<defs><clipPath id="cb-clip-basket"><path d="${cavity(cx, 90)}"/></clipPath><clipPath id="cb-clip-bed"><path class="cb-bed-clip" d=""/></clipPath></defs>` +
    `<rect x="${cx - 90}" y="262" width="180" height="38" rx="5" fill="#2A2624"/>` +
    `<rect x="${cx - 82}" y="267" width="164" height="4" rx="2" fill="#4A4541"/>` +
    `<g transform="rotate(-4 ${cx - 76} 221)">` +
    `<rect x="${cx - 184}" y="212" width="110" height="18" rx="9" fill="#2A2624"/>` +
    `<rect x="${cx - 174}" y="216" width="56" height="4" rx="2" fill="#55524A"/>` +
    `<rect x="${cx - 88}" y="209" width="13" height="24" rx="2" fill="#8E8A80"/>` +
    '</g>' +
    `<rect x="${cx - 76}" y="194" width="152" height="68" rx="6" fill="#DAD6CC"/>` +
    `<rect x="${cx - 76}" y="252" width="152" height="10" rx="5" fill="#B5B1A7"/>` +
    `<path d="${cavity(cx, 194)}" fill="#F6F2E7" stroke="#A39F95" stroke-width="1.500"/>` +
    '<g clip-path="url(#cb-clip-basket)">' +
    '<path class="cb-bed" d="" fill="#6B3A1F"/>' +
    `<g clip-path="url(#cb-clip-bed)" fill="#8A5530">${speckles(cx)}</g>` +
    '<g class="cb-clumps" fill="#46271A"></g>' +
    '<path class="cb-bed-top" d="" fill="none" stroke="#8A5530" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</g>' +
    `<rect x="${cx - 83}" y="189" width="18" height="6" rx="2" fill="#EDEAE2" stroke="#A39F95"/>` +
    `<rect x="${cx + 65}" y="189" width="18" height="6" rx="2" fill="#EDEAE2" stroke="#A39F95"/>`
  );
}

/* 3. Portafilter: the dosing cup is turned over onto the basket. The cup is drawn about its own centre. */
export const PORTAFILTER_X = 326;
export function portafilterScene() {
  return svg(
    WALL +
    portafilter(PORTAFILTER_X) +
    '<defs><clipPath id="cb-clip-cup"><path d="M-57 -46h114l-7.800 81.500a9 9 0 0 1-9 8.500h-80.400a9 9 0 0 1-9-8.500z"/></clipPath></defs>' +
    '<g class="cb-pf-cup">' +
    '<path d="M-58 -46h116l-8 82a10 10 0 0 1-10 10h-80a10 10 0 0 1-10-10z" fill="#FAF9F5" fill-opacity=".8"/>' +
    '<g clip-path="url(#cb-clip-cup)"><g class="cb-pf-cupfill"><rect x="-58" y="2" width="116" height="48" fill="#6B3A1F"/><path d="M-58 2c14-7 26 3 40-2s24-6 38-1 26-4 38 3v6H-58z" fill="#8A5530"/></g></g>' +
    '<path d="M-58 -46h116l-8 82a10 10 0 0 1-10 10h-80a10 10 0 0 1-10-10z" fill="none" stroke="#A39F95" stroke-width="1.500"/>' +
    '<path d="M-46 -36l6 66" stroke="#FAF9F5" stroke-opacity=".7" stroke-width="4" stroke-linecap="round"/>' +
    '</g>' +
    cue(80, 250)
  );
}

/* 4. Distribute: a needle tool over the heaped basket. The tool is drawn about the point where its needles leave the collar. */
export const BASKET_X = 240;
export function wdtScene() {
  let needles = '';
  for (let i = 0; i < 7; i++) needles += `M${(i * 4.4 - 13.2).toFixed(1)} -20L${i * 7 - 21} 44`;
  return svg(
    WALL +
    portafilter(BASKET_X) +
    '<g class="cb-wdt">' +
    `<path d="${needles}" stroke="#8E8A80" stroke-width="1.300" stroke-linecap="round"/>` +
    '<rect x="-16" y="-30" width="32" height="10" rx="2.500" fill="#2A2624"/>' +
    '<rect x="-13" y="-76" width="26" height="48" rx="9" fill="#B98A5A"/>' +
    '<rect x="-8" y="-69" width="5" height="32" rx="2.500" fill="#DDB57C"/>' +
    '</g>' +
    cue(BASKET_X, 150),
    NEAR_BASKET,
  );
}

/* 5. Tamp: a steel tamper with a walnut handle. Drawn with its face on y = 0. */
export function tampScene() {
  return svg(
    WALL +
    portafilter(BASKET_X) +
    '<g class="cb-tamper">' +
    `<rect x="${BASKET_X - 25}" y="-88" width="50" height="60" rx="21" fill="#B98A5A"/>` +
    `<rect x="${BASKET_X - 16}" y="-79" width="7" height="36" rx="3.500" fill="#DDB57C"/>` +
    `<rect x="${BASKET_X - 10}" y="-30" width="20" height="16" fill="#A39F95"/>` +
    `<rect x="${BASKET_X - 62}" y="-16" width="124" height="16" rx="3" fill="#C8C4BA"/>` +
    `<rect x="${BASKET_X - 58}" y="-14" width="116" height="3" rx="1.500" fill="#F0EDE6"/>` +
    '</g>' +
    cue(BASKET_X, 92),
    NEAR_TAMPER,
  );
}

/* The Gemilai's front and its E61 group, from the coffee hero card, with the drip tray and the scale below. */
function machine({ glass }) {
  return (
    '<defs><clipPath id="cb-clip-glass"><path d="M206 214h68l-4.800 39.500a11 11 0 0 1-11 10.500h-36.400a11 11 0 0 1-11-10.500z"/></clipPath></defs>' +
    WALL +
    '<rect x="84" y="-6" width="312" height="296" fill="#E6E2D8"/>' +
    '<path d="M85 0v288M395 0v288" stroke="#CFCABF" stroke-width="2"/>' +
    '<rect x="84" y="-6" width="312" height="88" fill="#D5D0C5"/>' +
    '<rect x="84" y="75" width="312" height="7" fill="#C2BDB1"/>' +
    '<rect x="78" y="288" width="324" height="12" rx="3" fill="#D5D0C5"/>' +
    '<rect x="84" y="288" width="312" height="4" rx="1.500" fill="#8E8A80"/>' +
    '<path d="M90 290h300" stroke="#4A4541" stroke-width="1.400" stroke-dasharray="4 3"/>' +
    scale(165, 266, 150) +
    '<g transform="translate(60 0) scale(1.200)">' +
    '<path d="M126 20c0-11 11-17 24-17s24 6 24 17z" fill="#EDEAE2"/><path d="M158 4c9 2 16 7 16 16h-10c0-7-2-12-6-16z" fill="#C8C4BA"/>' +
    '<rect x="134" y="20" width="32" height="9" rx="2" fill="#A39F95"/>' +
    '<rect x="104" y="28" width="92" height="70" rx="14" fill="#C8C4BA"/>' +
    '<rect x="113" y="35" width="10" height="56" rx="5" fill="#F0EDE6"/><rect x="178" y="35" width="9" height="56" rx="4.500" fill="#A39F95"/>' +
    '<rect x="194" y="52" width="24" height="22" rx="5" fill="#B5B1A7"/>' +
    '<rect x="200" y="74" width="14" height="20" fill="#C8C4BA"/><rect x="197" y="94" width="20" height="7" rx="2" fill="#A39F95"/><rect x="203" y="101" width="8" height="8" rx="1.500" fill="#B5B1A7"/>' +
    '<g class="cb-lever" transform="rotate(36 207 63)"><path d="M207 63h54" stroke="#DAD6CC" stroke-width="7" stroke-linecap="round"/><path d="M207 65.500h54" stroke="#A39F95" stroke-width="2" stroke-linecap="round"/><rect x="256" y="53" width="32" height="20" rx="10" fill="#2A2624"/><rect x="262" y="56" width="16" height="4" rx="2" fill="#55524A"/></g>' +
    '<circle cx="207" cy="63" r="6.500" fill="#F0EDE6"/><circle cx="207" cy="63" r="2.500" fill="#A39F95"/>' +
    '<path d="M98 98h104l8 14H90z" fill="#B5B1A7"/>' +
    '<g class="cb-pf">' +
    '<g class="cb-pf-handle" transform="rotate(-5 92 118)"><rect x="12" y="111" width="80" height="14" rx="7" fill="#2A2624"/><rect x="20" y="114" width="40" height="3.500" rx="1.750" fill="#55524A"/><rect x="80" y="110" width="10" height="16" rx="2" fill="#8E8A80"/></g>' +
    '<rect x="86" y="111" width="128" height="15" rx="4" fill="#DAD6CC"/><rect x="92" y="114" width="116" height="3" rx="1.500" fill="#F0EDE6"/>' +
    '<path d="M100 126h100l-8 16h-84z" fill="#A39F95"/>' +
    '<rect x="143" y="142" width="14" height="8" fill="#8E8A80"/>' +
    '<path d="M126 150h48a7 7 0 0 1 7 7v5h-13v-4h-36v4h-13v-5a7 7 0 0 1 7-7z" fill="#B5B1A7"/>' +
    '</g>' +
    '</g>' +
    (glass
      ? '<g class="cb-glass">' +
        '<path d="M204 214h72l-5 40a12 12 0 0 1-12 12h-38a12 12 0 0 1-12-12z" fill="#FAF9F5" fill-opacity=".82" stroke="#B4AD9A" stroke-width="1.500"/>' +
        '<g class="cb-drips" fill="#6B3A1F"><circle cx="210.600" cy="197" r="2.300"/><circle cx="269.400" cy="197" r="2.300"/></g>' +
        '<g class="cb-streams">' +
        '<path class="cb-stream" d="M210.600 194.400Q213 226 217 264M269.400 194.400Q267 226 263 264" fill="none" stroke="#6B3A1F" stroke-width="3" stroke-linecap="round"/>' +
        '<path class="cb-flow" d="M210.600 194.400Q213 226 217 264M269.400 194.400Q267 226 263 264" fill="none" stroke="#B9763F" stroke-width="1.100" stroke-linecap="round" stroke-dasharray="5 11"/>' +
        '</g>' +
        '<g clip-path="url(#cb-clip-glass)"><g class="cb-liquid" transform="translate(0 52)"><rect x="200" y="216" width="80" height="56" fill="#46271A"/><rect class="cb-crema" x="200" y="216" width="80" height="6" fill="#C58749"/><path d="M200 222c7-2 11 2 18 0s11 2 18 0 11 2 18 0 11 2 18 0 6 1 8 0v3h-80z" fill="#8A5530"/></g></g>' +
        '<path d="M213 222l3.500 34" stroke="#FAF9F5" stroke-opacity=".4" stroke-width="3.500" stroke-linecap="round"/>' +
        '<path d="M204 214h72" stroke="#D6CFBD" stroke-width="2.500" stroke-linecap="round"/>' +
        '</g>'
      : '')
  );
}

/* 6. Lock in. */
export function lockScene() {
  return svg(machine({ glass: false }) + cue(110, 196));
}

/* 7. Cup. */
export function cupScene() {
  return svg(machine({ glass: true }) + cue(420, 270));
}

/* 8. Brew. */
export function brewScene() {
  return svg(machine({ glass: true }) + cue(372, 122));
}

/* 9. Drinks: a glass filled in layers from the drink's parts, bottom layer first. */
const LAYER_FILL = {
  espresso: '#46271A',
  steamedMilk: '#EBDCC0',
  foam: '#FBF6EA',
  hotWater: '#E4DCCA',
  coldWater: '#DCE4E0',
  coldMilk: '#F2E9D7',
  aerated: '#7A4A2A',
  head: '#D9B88A',
};
export const layerFill = (kind) => LAYER_FILL[kind];

const GLASS_SIZE = { s: [70, 74], m: [88, 112], l: [96, 150] };

function glass(drink, cx, bottom, id) {
  const [w, h] = GLASS_SIZE[drink.size];
  const x0 = cx - w / 2;
  const y0 = bottom - h;
  const outline = `M${x0} ${y0}h${w}l-7 ${h - 10}a10 10 0 0 1-10 10h-${w - 34}a10 10 0 0 1-10-10z`;
  const top = y0 + 9;
  const total = drink.layers.reduce((sum, layer) => sum + layer.parts, 0);
  let y = bottom;
  let layers = '';
  drink.layers.forEach((layer, i) => {
    const height = ((bottom - top) * layer.parts) / total;
    y -= height;
    const last = i === drink.layers.length - 1;
    layers += `<rect x="${x0}" y="${y.toFixed(1)}" width="${w}" height="${(height + 0.5).toFixed(1)}" fill="${LAYER_FILL[layer.kind]}"/>`;
    if (layer.kind === 'espresso' && last) layers += `<rect x="${x0}" y="${y.toFixed(1)}" width="${w}" height="5" fill="#C58749"/>`;
    if ((layer.kind === 'foam' || layer.kind === 'head') && height > 8) {
      for (let b = 0; b < 5; b++) layers += `<circle cx="${(x0 + 14 + (b * (w - 28)) / 4).toFixed(1)}" cy="${(y + 5 + (b % 2) * 3).toFixed(1)}" r="1.600" fill="#141413" fill-opacity=".12"/>`;
    }
    if (!last) layers += `<path d="M${x0} ${y.toFixed(1)}h${w}" stroke="#141413" stroke-opacity=".14"/>`;
  });
  let ice = '';
  if (drink.ice) {
    const cubes = [[-0.2, 0.3, -12], [0.22, 0.42, 14], [-0.05, 0.64, 8]];
    cubes.forEach(([dx, dy, turn]) => {
      const x = cx + dx * w;
      const yy = top + dy * (bottom - top);
      ice += `<rect x="${(x - 12).toFixed(1)}" y="${(yy - 12).toFixed(1)}" width="24" height="24" rx="4" transform="rotate(${turn} ${x.toFixed(1)} ${yy.toFixed(1)})" fill="#FAF9F5" fill-opacity=".38" stroke="#FAF9F5" stroke-opacity=".85" stroke-width="1.500" vector-effect="non-scaling-stroke"/>`;
    });
  }
  return (
    `<defs><clipPath id="${id}"><path d="${outline}"/></clipPath></defs>` +
    `<path d="${outline}" fill="#FAF9F5" fill-opacity=".82"/>` +
    `<g clip-path="url(#${id})">${layers}${ice}</g>` +
    `<path d="${outline}" fill="none" stroke="#B4AD9A" stroke-width="1.500" vector-effect="non-scaling-stroke"/>` +
    `<path d="M${x0 + 9} ${y0 + 12}l${(5 * (h - 30)) / h} ${h - 34}" stroke="#FAF9F5" stroke-opacity=".45" stroke-width="4" stroke-linecap="round"/>`
  );
}

export function drinkScene(drink) {
  return svg(WALL + glass(drink, 240, 300, 'cb-clip-drink'), NEAR_GLASS);
}

/* The same glass, small, for the list of drinks. */
export function drinkGlyph(drink) {
  return `<svg viewBox="0 0 104 156" aria-hidden="true" focusable="false">${glass(drink, 52, 154, `cb-clip-glyph-${drink.id}`)}</svg>`;
}

/* The small glass beside the entry button: an espresso with its crema. */
export const ENTRY_GLYPH =
  '<svg viewBox="0 0 76 56" width="57" height="42" aria-hidden="true" focusable="false">' +
  '<defs><clipPath id="cb-clip-entry"><path d="M4 2h68l-4.800 39.500a11 11 0 0 1-11 10.500H19.800a11 11 0 0 1-11-10.500z"/></clipPath></defs>' +
  '<path d="M2 2h72l-5 40a12 12 0 0 1-12 12H19a12 12 0 0 1-12-12z" fill="#FAF9F5" stroke="#B4AD9A" stroke-width="1.500"/>' +
  '<g clip-path="url(#cb-clip-entry)"><rect y="26" width="76" height="30" fill="#46271A"/><rect y="26" width="76" height="6" fill="#C58749"/><path d="M0 32c7-2 11 2 18 0s11 2 18 0 11 2 18 0 11 2 18 0 6 1 8 0v3H0z" fill="#8A5530"/></g>' +
  '<path d="M2 2h72" stroke="#D6CFBD" stroke-width="2.500" stroke-linecap="round"/>' +
  '</svg>';

/* Lucide icons, inlined. */
const icon = (paths) =>
  `<svg class="cb-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${paths.map((d) => `<path d="${d}"/>`).join('')}</svg>`;
export const ICONS = {
  close: icon(['M18 6 6 18', 'm6 6 12 12']),
  next: icon(['M5 12h14', 'm12 5 7 7-7 7']),
  again: icon(['M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.740 2.740L3 8', 'M3 3v5h5']),
  pointer: icon([
    'M22 14a8 8 0 0 1-8 8',
    'M18 11v-1a2 2 0 0 0-2-2 2 2 0 0 0-2 2',
    'M14 10V9a2 2 0 0 0-2-2 2 2 0 0 0-2 2v1',
    'M10 9.500V4a2 2 0 0 0-2-2 2 2 0 0 0-2 2v10',
    'M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.800 0-4.500-.860-5.990-2.340l-3.600-3.600a2 2 0 0 1 2.830-2.820L7 15',
  ]),
};
