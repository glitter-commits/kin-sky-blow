import {
  anglesOf, aspectsWithin, castChart, chartAt, formatLon, houseOf, isRetro, signOf, type Aspect,
  type Chart, type Point,
} from '../astro';
import { aspectLine, houseLine, ordinal, PLANET, placementLine, SIGN } from '../meaning';
import { formatOffset, formatWhen } from '../time';
import type { Block, Row, Values, WheelData } from './types';

export const chartOf = (v: Values) => castChart(v.birth, v.system);
export const partnerChart = (v: Values) => castChart(v.partner, v.system);

export const targetDate = (v: Values) => {
  if (v.date && /^\d{4}-\d{2}-\d{2}$/.test(v.date)) {
    const today = new Date();
    const d = new Date(`${v.date}T12:00:00Z`);
    // If the chosen day is today, use the current moment.
    if (d.toISOString().slice(0, 10) === today.toISOString().slice(0, 10)) return today;
    return d;
  }
  return new Date();
};

/** Points worth reading in a natal chart: planets, nodes, plus angles if the time is known. */
export function natalPoints(c: Chart, withAngles = true) {
  const pts: Point[] = [...c.planets, c.points[0], c.points[2]];
  return withAngles && c.timeKnown ? [...pts, ...anglesOf(c).slice(0, 2)] : pts;
}

export const retro = (p: Point) => (isRetro(p) ? ' ℞' : '');

export function placementRow(c: Chart, p: Point, withHouse = true): Row {
  const house = withHouse && c.timeKnown && !['Asc', 'MC', 'Dsc', 'IC'].includes(p.key) ? houseOf(p.lon, c.cusps) : null;
  return {
    glyph: p.glyph,
    label: p.name,
    value: formatLon(p.lon) + retro(p) + (house ? ` · ${ordinal(house)} house` : ''),
    note: placementLine(p.key, signOf(p.lon)),
  };
}

export function aspectRows(list: Aspect[], self = true, max = 40): Row[] {
  return list.slice(0, max).map((x) => ({
    glyph: x.type.symbol,
    label: `${x.a.name} ${x.type.name.toLowerCase()} ${x.b.name}`,
    value: `${x.orb.toFixed(1)}° orb${x.applying == null ? '' : x.applying ? ', applying' : ', separating'}`,
    note: self ? aspectLine(x.a.key, x.b.key, x.type.name) : `${x.type.name}: ${x.a.name} ${x.type.name === 'Conjunction' ? 'meets' : 'and'} ${x.b.name}.`,
    tone: x.type.nature,
  }));
}

export function wheelOf(c: Chart, extra: Partial<WheelData> = {}): Block {
  const inner = natalPoints(c, false);
  const aspects = aspectsWithin(inner);
  return {
    kind: 'wheel',
    data: {
      inner,
      asc: c.timeKnown ? c.asc : undefined,
      mc: c.timeKnown ? c.mc : undefined,
      cusps: c.timeKnown ? c.cusps : undefined,
      lines: aspects.map((x) => ({ a: x.a.lon, b: x.b.lon, nature: x.type.nature })),
      ...extra,
    },
  };
}

export function birthSummary(c: Chart) {
  const b = c.birth;
  const where = b.place?.name ? ` in ${b.place.name}` : '';
  const local = b.timeKnown ? `${b.date} at ${b.time}` : `${b.date} (time unknown, noon used)`;
  return `${local}${where} · ${formatOffset(c.offsetMinutes)} · ${formatWhen(c.when, 'UTC', true)} UTC`;
}

export function timeWarning(c: Chart): string[] {
  if (c.timeKnown) return [];
  return [
    'Without a birth time we used noon. Your rising sign, houses and angles can’t be known, and the Moon could be up to 7° away — possibly in the neighbouring sign.',
  ];
}

export function signParagraph(key: string, lon: number) {
  const sign = signOf(lon);
  const s = SIGN[sign];
  const p = PLANET[key];
  return [
    p ? `${capitalised(p.theme)}. ${p.asks}` : '',
    `In ${sign} — ${s.tagline} — this energy is ${s.style}. ${s.gifts}`,
    `Room to grow: ${s.growth}`,
  ].filter(Boolean);
}

const capitalised = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function housePhrase(c: Chart, lon: number) {
  if (!c.timeKnown) return null;
  return houseLine(houseOf(lon, c.cusps));
}

export const nowChart = (t: Date) => chartAt(t, { name: '', lat: 0, lon: 0, tz: 'UTC' });
