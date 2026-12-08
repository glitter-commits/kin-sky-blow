import { formatLon, houseOf, norm, signOf, type Chart } from '../astro';
import { capitalise, HOUSE, ordinal, RULERS, SIGN } from '../meaning';
import { chartOf } from './helpers';
import type { Result, ToolImpl, Values } from './types';

/**
 * Lots (Arabic parts): Ascendant + A − B, with A and B swapped at night where
 * the tradition says so. Where traditions disagree we name the source we used.
 */
type Ref = 'Sun' | 'Moon' | 'Mercury' | 'Venus' | 'Mars' | 'Jupiter' | 'Saturn' | 'Fortune' | 'Spirit' | 'Asc' | 'MC' | '19Aries' | '3Taurus' | 'Cusp9' | 'Cusp9Ruler';

type LotDef = { name: string; a: Ref; b: Ref; reverse: boolean; about: string; source: string };

export const LOTS: Record<string, LotDef> = {
  fortune: { name: 'Lot of Fortune', a: 'Moon', b: 'Sun', reverse: true, about: 'Your body, health, material circumstances — where life flows your way without effort.', source: 'Hellenistic (Valens, Paulus)' },
  spirit: { name: 'Lot of Spirit', a: 'Sun', b: 'Moon', reverse: true, about: 'Your mind, will and vocation — the things you choose to pursue.', source: 'Hellenistic (Valens, Paulus)' },
  eros: { name: 'Lot of Eros', a: 'Venus', b: 'Spirit', reverse: true, about: 'Desire and longing — what you are drawn to and love.', source: 'Hermetic lots (Paulus)' },
  necessity: { name: 'Lot of Necessity', a: 'Fortune', b: 'Mercury', reverse: true, about: 'Constraints, struggles and what must be done.', source: 'Hermetic lots (Paulus)' },
  courage: { name: 'Lot of Courage', a: 'Fortune', b: 'Mars', reverse: true, about: 'Boldness, daring — and the fights you take on.', source: 'Hermetic lots (Paulus)' },
  victory: { name: 'Lot of Victory', a: 'Jupiter', b: 'Spirit', reverse: true, about: 'Success, faith and what you win through belief.', source: 'Hermetic lots (Paulus)' },
  nemesis: { name: 'Lot of Nemesis', a: 'Fortune', b: 'Saturn', reverse: true, about: 'Hidden difficulties, limits and the reckoning you must face.', source: 'Hermetic lots (Paulus)' },
  marriage: { name: 'Lot of Marriage', a: 'Venus', b: 'Saturn', reverse: false, about: 'Long-term partnership and what it asks of you.', source: 'Valens (no reversal)' },
  children: { name: 'Lot of Children', a: 'Saturn', b: 'Jupiter', reverse: true, about: 'Children, creative offspring and legacy.', source: 'Bonatti' },
  father: { name: 'Lot of the Father', a: 'Saturn', b: 'Sun', reverse: true, about: 'Your father, paternal line and inherited authority.', source: 'Bonatti' },
  mother: { name: 'Lot of the Mother', a: 'Moon', b: 'Venus', reverse: true, about: 'Your mother, maternal line and early nurture.', source: 'Bonatti' },
  siblings: { name: 'Lot of Siblings', a: 'Jupiter', b: 'Saturn', reverse: false, about: 'Brothers, sisters and close peers.', source: 'Bonatti (no reversal)' },
  friends: { name: 'Lot of Friends', a: 'Moon', b: 'Mercury', reverse: false, about: 'Friendship and allies.', source: 'Bonatti (no reversal)' },
  exaltation: { name: 'Lot of Exaltation', a: '19Aries', b: 'Sun', reverse: false, about: 'Honours, rank and where you are lifted up.', source: 'Bonatti (night: 3° Taurus − Moon)' },
  basis: { name: 'Lot of Basis', a: 'Fortune', b: 'Spirit', reverse: false, about: 'Your foundations: what you stand on.', source: 'Hermetic lots, simplified' },
  faith: { name: 'Lot of Faith', a: 'Mercury', b: 'Moon', reverse: true, about: 'Belief, religion and trust.', source: 'Bonatti' },
  commerce: { name: 'Lot of Commerce', a: 'Mercury', b: 'Sun', reverse: false, about: 'Trade, business and buying and selling.', source: 'Bonatti (no reversal)' },
  travel: { name: 'Lot of Travel', a: 'Cusp9', b: 'Cusp9Ruler', reverse: false, about: 'Journeys, especially long ones.', source: 'Bonatti (9th cusp − its ruler)' },
  knowledge: { name: 'Lot of Knowledge', a: 'Mercury', b: 'Mars', reverse: true, about: 'Learning, study and understanding.', source: 'Abu Ma’shar (variant)' },
};

export function refLon(c: Chart, r: Ref | string): number {
  const sun = c.planets[0].lon, moon = c.planets[1].lon;
  switch (r) {
    case 'Asc': return c.asc;
    case 'MC': return c.mc;
    case 'Fortune': return norm(c.isDay ? c.asc + moon - sun : c.asc + sun - moon);
    case 'Spirit': return norm(c.isDay ? c.asc + sun - moon : c.asc + moon - sun);
    case '19Aries': return 19;
    case '3Taurus': return 33;
    case 'Cusp9': return c.cusps[8];
    case 'Cusp9Ruler': return c.planets.find((p) => p.key === RULERS[signOf(c.cusps[8])].traditional)!.lon;
    default: {
      const p = c.planets.find((x) => x.key === r);
      if (!p) throw Error(`Unknown point ${r}.`);
      return p.lon;
    }
  }
}

export function lotLon(c: Chart, def: Pick<LotDef, 'a' | 'b' | 'reverse'>, key?: string) {
  if (key === 'exaltation' && !c.isDay) return norm(c.asc + 33 - c.planets[1].lon);
  const [a, b] = def.reverse && !c.isDay ? [def.b, def.a] : [def.a, def.b];
  return norm(c.asc + refLon(c, a) - refLon(c, b));
}

const pretty = (r: string) => ({ '19Aries': '19° Aries', '3Taurus': '3° Taurus', Cusp9: '9th cusp', Cusp9Ruler: 'ruler of the 9th', Asc: 'Ascendant', MC: 'Midheaven' } as Record<string, string>)[r] ?? r;

function describe(c: Chart, lon: number, name: string, about: string, formula: string, source?: string): Result {
  const sign = signOf(lon);
  const house = houseOf(lon, c.cusps);
  const ruler = RULERS[sign].traditional;
  const rp = c.planets.find((p) => p.key === ruler)!;
  return {
    headline: `Your ${name} is in ${sign}, in the ${ordinal(house)} house.`,
    lead: about,
    blocks: [
      { kind: 'text', title: formatLon(lon), body: [`${sign} gives it a ${SIGN[sign].style} flavour. It lives in your ${ordinal(house)} house: ${HOUSE[house - 1].area}.`, `Its ruler, ${ruler}, is in ${signOf(rp.lon)} in your ${ordinal(houseOf(rp.lon, c.cusps))} house — follow ${ruler} to see how this lot gets activated.`] },
      { kind: 'rows', rows: [{ label: 'Formula', value: formula, note: source ? `Source: ${source}.` : undefined }, { label: 'Chart', value: c.isDay ? 'Day birth' : 'Night birth' }] },
    ],
    notes: ['Lot formulas vary between traditions. We show exactly which one we used.'],
  };
}

function lotTool(key: string): ToolImpl {
  const def = LOTS[key];
  return {
    inputs: ['birth'],
    run(v) {
      const c = chartOf(v);
      if (!c.timeKnown) throw Error('Lots are measured from the Ascendant, so they need a birth time.');
      const lon = lotLon(c, def, key);
      const [a, b] = def.reverse && !c.isDay ? [def.b, def.a] : [def.a, def.b];
      const formula = key === 'exaltation' && !c.isDay ? 'Ascendant + 3° Taurus − Moon' : `Ascendant + ${pretty(a)} − ${pretty(b)}`;
      return describe(c, lon, def.name, def.about, formula, def.source + (def.reverse ? ', reversed at night' : ''));
    },
  };
}

function custom(v: Values): Result {
  const c = chartOf(v);
  if (!c.timeKnown) throw Error('Lots are measured from the Ascendant, so they need a birth time.');
  const { a, b, reverse } = v.lot;
  if (!a || !b || a === b) throw Error('Pick two different points for A and B.');
  const lon = lotLon(c, { a: a as Ref, b: b as Ref, reverse }, undefined);
  const [x, y] = reverse && !c.isDay ? [b, a] : [a, b];
  return describe(c, lon, 'custom lot', 'Your own formula, cast from the Ascendant.', `Ascendant + ${pretty(x)} − ${pretty(y)}`);
}

export const lotTools: Record<string, ToolImpl> = {
  ...Object.fromEntries(Object.keys(LOTS).map((k) => [`lot-of-${k}`, lotTool(k)])),
  'custom-arabic-part-calculator': { inputs: ['birth', 'lot'], run: custom },
};

export const LOT_REFS = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Fortune', 'Spirit', 'MC'];
export { capitalise };
