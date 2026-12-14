// Electional astrology: finding a good moment to begin something.
//
// Every two-hour slot in the coming weeks is scored against a fixed, visible
// rule table (RULES). A slot with the Moon void of course is left out entirely.
// Adjacent slots with the same score for the same reasons merge into one window.

import { ascOf, bodyLon, bodySpeed, DAY, modalityOf, moonPhaseAngle, obliquity, ramcOf, separation, signedDiff, signOf, type Place, type Planet } from './astro';
import { voidPeriods } from './tools/timing';

export type Intention = 'begin' | 'contract' | 'romance' | 'travel' | 'move' | 'launch';
export type Reason = { id: string; text: string; weight: number };
export type Window = { start: Date; end: Date; score: number; reasons: Reason[] };

export const INTENTIONS: { id: Intention; label: string }[] = [
  { id: 'begin', label: 'Starting something new' },
  { id: 'contract', label: 'Signing an agreement' },
  { id: 'romance', label: 'A date or proposal' },
  { id: 'travel', label: 'Setting off on a trip' },
  { id: 'move', label: 'Moving home' },
  { id: 'launch', label: 'Launching a project or business' },
];

const ALL: Intention[] = ['begin', 'contract', 'romance', 'travel', 'move', 'launch'];
const KEY_PLANET: Record<Intention, Planet> = { begin: 'Sun', contract: 'Mercury', romance: 'Venus', travel: 'Mercury', move: 'Moon', launch: 'Jupiter' };

/** The rule table, shown in full on the tool page. Weight 0 with `exclude` removes the slot. */
export const RULES: { id: string; appliesTo: Intention[]; weight: number; exclude?: boolean; text: string }[] = [
  { id: 'voc', appliesTo: ALL, weight: 0, exclude: true, text: 'Moon void of course — left out entirely' },
  { id: 'waxing', appliesTo: ['begin', 'launch', 'romance', 'contract'], weight: 2, text: 'Moon waxing (growing from new to full)' },
  { id: 'mercury-rx', appliesTo: ['contract', 'travel', 'launch'], weight: -3, text: 'Mercury retrograde' },
  { id: 'venus-rx', appliesTo: ['romance'], weight: -3, text: 'Venus retrograde' },
  { id: 'moon-weak', appliesTo: ALL, weight: -2, text: 'Moon in Scorpio or Capricorn, where it is uncomfortable' },
  { id: 'moon-strong', appliesTo: ALL, weight: 1, text: 'Moon in Taurus or Cancer, where it is strong' },
  { id: 'moon-dark', appliesTo: ALL, weight: -2, text: 'Moon within 8½° of the Sun (dark Moon)' },
  { id: 'moon-benefic', appliesTo: ALL, weight: 2, text: 'Moon applying by trine or sextile to Venus or Jupiter (within 6°)' },
  { id: 'moon-malefic', appliesTo: ALL, weight: -2, text: 'Moon applying by conjunction, square or opposition to Mars or Saturn (within 6°)' },
  { id: 'asc-fixed', appliesTo: ['move', 'contract'], weight: 1, text: 'Fixed sign rising — for things meant to last' },
  { id: 'asc-cardinal', appliesTo: ['begin', 'launch', 'travel'], weight: 1, text: 'Cardinal sign rising — for getting things moving' },
  { id: 'key-free', appliesTo: ALL, weight: 1, text: 'Key planet direct and clear of the Sun (Mercury for contracts and travel, Venus for romance, the Moon for moving, Jupiter for launches)' },
];

const SLOT = 2 * 3600_000;
const HOUR = 3600_000;

export function checkPlace(place: Place | null | undefined): Place {
  if (!place) throw new Error('Choose a location — the rising sign and the timing depend on where you’ll be.');
  if (Math.abs(place.lat) >= 66) throw new Error('The electional finder works for places below 66° latitude. Further north or south, the rising sign can race or stall, and its rules stop making sense.');
  return place;
}

/** Applying aspect within `orb` from the Moon to `planet` at any of `angles`. */
function moonApplying(t: Date, planet: Planet, angles: number[], orb: number): number | null {
  const later = new Date(+t + HOUR);
  const gap = (when: Date) => separation(bodyLon('Moon', when), bodyLon(planet, when));
  const now = gap(t), next = gap(later);
  for (const a of angles) {
    const d = Math.abs(now - a);
    if (d <= orb && Math.abs(next - a) < d) return a;
  }
  return null;
}

type Voids = { from: Date | null; to: Date }[];
const inVoid = (t: number, voids: Voids) => voids.some((p) => p.from && t < +p.to && t + SLOT > +p.from);

function score(intention: Intention, place: Place, t: Date, voids: Voids) {
  const reasons: Reason[] = [];
  const add = (id: string, text: string) => {
    const rule = RULES.find((r) => r.id === id)!;
    if (rule.appliesTo.includes(intention)) reasons.push({ id, text, weight: rule.weight });
  };
  if (inVoid(+t, voids)) {
    add('voc', 'The Moon is void of course');
    return { score: 0, reasons, excluded: true };
  }
  const moon = bodyLon('Moon', t), sun = bodyLon('Sun', t);
  const phase = moonPhaseAngle(t);
  if (phase > 0 && phase < 180) add('waxing', 'Waxing Moon');
  if (bodySpeed('Mercury', t) < 0) add('mercury-rx', 'Mercury retrograde');
  if (bodySpeed('Venus', t) < 0) add('venus-rx', 'Venus retrograde');
  const ms = signOf(moon);
  if (ms === 'Scorpio' || ms === 'Capricorn') add('moon-weak', `Moon in ${ms}`);
  if (ms === 'Taurus' || ms === 'Cancer') add('moon-strong', `Moon in ${ms}`);
  if (separation(moon, sun) < 8.5) add('moon-dark', 'Dark Moon');
  for (const p of ['Venus', 'Jupiter'] as const) {
    const a = moonApplying(t, p, [60, 120], 6);
    if (a !== null) { add('moon-benefic', `Moon ${a === 120 ? 'trine' : 'sextile'} ${p}`); break; }
  }
  for (const p of ['Mars', 'Saturn'] as const) {
    const a = moonApplying(t, p, [0, 90, 180], 6);
    if (a !== null) { add('moon-malefic', `Moon ${a === 0 ? 'conjunct' : a === 90 ? 'square' : 'opposite'} ${p}`); break; }
  }
  const asc = ascOf(ramcOf(t, place.lon), obliquity(t), place.lat);
  const mod = modalityOf(asc);
  if (mod === 'Fixed') add('asc-fixed', `${signOf(asc)} rising`);
  if (mod === 'Cardinal') add('asc-cardinal', `${signOf(asc)} rising`);
  const key = KEY_PLANET[intention];
  // The Sun can't be retrograde or "near the Sun", so starting something new has no key-planet rule.
  if (key !== 'Sun') {
    const direct = key === 'Moon' || bodySpeed(key, t) >= 0;
    const clear = Math.abs(signedDiff(bodyLon(key, t), sun)) > 8.5;
    if (direct && clear) add('key-free', `${key} direct and clear of the Sun`);
  }
  return { score: reasons.reduce((s, r) => s + r.weight, 0), reasons, excluded: false };
}

/** Score the two-hour slot starting at `t`. */
export function scoreSlot(intention: Intention, place: Place, t: Date) {
  return score(intention, checkPlace(place), t, voidPeriods(new Date(+t - 3 * DAY), 6));
}

/** The best windows in the next `days` days: at most five, best first, then earliest. */
export function electionalWindows(intention: Intention, place: Place, start: Date, days = 30): Window[] {
  checkPlace(place);
  const t0 = Math.ceil(+start / SLOT) * SLOT;
  const voids = voidPeriods(new Date(t0 - 3 * DAY), days + 4);
  const windows: Window[] = [];
  let open: Window | null = null;
  const key = (r: Reason[]) => r.map((x) => x.id).join(',');
  for (let t = t0; t < t0 + days * DAY; t += SLOT) {
    const s = score(intention, place, new Date(t), voids);
    if (s.excluded || !s.reasons.length) { open = null; continue; }
    if (open && open.score === s.score && key(open.reasons) === key(s.reasons) && +open.end === t) {
      open.end = new Date(t + SLOT);
    } else {
      open = { start: new Date(t), end: new Date(t + SLOT), score: s.score, reasons: s.reasons };
      windows.push(open);
    }
  }
  return windows.sort((a, b) => b.score - a.score || +a.start - +b.start).slice(0, 5);
}
