/* The shot model: how the weight in the glass grows with time, and how a stopped shot is graded. */

export const DOSE = 18;
export const TARGET = 36;
/* Shot seconds per real second, so a 27 s shot takes about 13 s to pull. */
export const CLOCK_SPEED = 2;
/* Seconds of pre-infusion before the first drops land. */
export const FIRST_DROPS = 6;
/* The glass overflows here and the shot stops itself. */
export const GLASS_FULL = 78;

/* Grams in the glass after t shot seconds. `pace` varies a little per shot, as a grind does. */
export function weightAt(t, pace = 1) {
  const x = Math.max(0, t - FIRST_DROPS);
  return pace * (0.04 * x * x + 0.85 * x);
}

/* Grams per shot second at t. */
export function flowAt(t, pace = 1) {
  const x = Math.max(0, t - FIRST_DROPS);
  return x > 0 ? pace * (0.08 * x + 0.85) : 0;
}

/* What still lands in the glass after the lever comes down. */
export function lastDrops(t, pace = 1) {
  return Math.min(1.6, flowAt(t, pace) * 0.4);
}

export function randomPace() {
  return 0.95 + Math.random() * 0.1;
}

/* Espresso out per gram of coffee in, to one decimal place. It is worked out from the weight as the scale shows it,
   so the three figures on screen always agree. */
export function ratioOf(weight) {
  const shown = Math.round(weight * 10) / 10;
  return Math.round((shown / DOSE) * 10) / 10;
}

/* Grade a stopped shot. The band is chosen from the ratio as displayed, so the words always match the figure. */
export function grade(weight, seconds, bands, overflow) {
  const ratio = ratioOf(weight);
  const band = weight >= GLASS_FULL ? overflow : bands.find((b) => ratio <= b.max) || bands[bands.length - 1];
  return {
    weight: weight.toFixed(1),
    time: String(Math.round(seconds)),
    ratio: ratio.toFixed(1),
    verdict: band.verdict,
    note: band.note,
  };
}

export function ordinal(n) {
  const tens = n % 100;
  if (tens >= 11 && tens <= 13) return `${n}th`;
  return `${n}${['th', 'st', 'nd', 'rd'][n % 10] || 'th'}`;
}
