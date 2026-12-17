/* The shared drink tally: one Abacus counter per drink. Reading never increments; a finished drink hits its counter once. */
import coffee from '../data/coffee.json';

const BASE = (import.meta.env.PUBLIC_COFFEE_TALLY_URL || coffee.tally.baseUrl).replace(/\/+$/, '');
/* Local development counts in its own namespace, so the live tally only ever holds real visits. */
const NAMESPACE = import.meta.env.PUBLIC_COFFEE_TALLY_NAMESPACE || coffee.tally.namespace + (import.meta.env.DEV ? '-dev' : '');
const TIMEOUT_MS = 12000;

async function request(action, key) {
  const response = await fetch(`${BASE}/${action}/${NAMESPACE}/${key}`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  /* A counter that has never been hit does not exist yet. */
  if (response.status === 404) return 0;
  if (!response.ok) throw new Error(`tally ${action} ${response.status}`);
  const { value } = await response.json();
  if (typeof value !== 'number') throw new Error('tally value missing');
  return value;
}

/* The current count for one drink, or null when the tally cannot be reached. */
export function read(key) {
  return request('get', key).catch(() => null);
}

/* Add one to a drink's counter and return the new count. Rejects when the tally cannot be reached. */
export function add(key) {
  return request('hit', key);
}
