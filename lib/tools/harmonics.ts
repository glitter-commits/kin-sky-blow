import {
  aspectsAcross, aspectsWithin, formatDeg, formatLon, norm, point, separation, signedDiff, signOf, type Point,
} from '../astro';
import { PLANET, SIGN } from '../meaning';
import { chartOf, natalPoints, wheelOf } from './helpers';
import type { Result, Row, ToolImpl, Values } from './types';
import { uranianLon, type UranianId } from '../uranian';
import { pointPage } from './points';

const B: ToolImpl['inputs'] = ['birth'];

/** The nearer midpoint of two longitudes. */
export const midpoint = (a: number, b: number) => norm(a + signedDiff(b, a) / 2);
const dialSep = (a: number, b: number, mod: number) => {
  const d = norm(a - b) % mod;
  return Math.min(d, mod - d);
};

function points(v: Values) {
  const c = chartOf(v);
  return { c, pts: natalPoints(c) };
}

function dial(mod: number): ToolImpl {
  return {
    inputs: B,
    run(v) {
      const { pts } = points(v);
      const sorted = [...pts].sort((a, b) => (a.lon % mod) - (b.lon % mod));
      const conj: Row[] = [];
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
        const d = dialSep(pts[i].lon, pts[j].lon, mod);
        if (d <= 1.5) conj.push({ label: `${pts[i].glyph} ${pts[i].name} = ${pts[j].glyph} ${pts[j].name}`, value: `${d.toFixed(2)}°`, note: mod === 360 ? 'Conjunction.' : `A hard aspect (multiple of ${mod}°) — these two are wired together.` });
      }
      return {
        headline: `Your ${mod}° dial.`,
        lead: mod === 90
          ? 'The 90° dial folds the zodiac four times, so conjunctions, squares and oppositions all line up. Uranian and Cosmobiology astrologers use it to spot hard aspects and midpoints at a glance.'
          : mod === 45 ? 'The 45° dial folds once more, so semi-squares and sesquiquadrates line up as well.' : 'The full 360° circle, laid out as a dial.',
        blocks: [
          { kind: 'dial', points: pts, modulus: mod },
          { kind: 'rows', title: 'Close on the dial (1.5°)', rows: conj.length ? conj : [{ label: 'None', value: '' }] },
          { kind: 'rows', title: 'Dial positions', rows: sorted.map((p) => ({ glyph: p.glyph, label: p.name, value: formatDeg(p.lon % mod) })) },
        ],
      };
    },
  };
}

function allMidpoints(v: Values): Result {
  const { pts } = points(v);
  const rows: Row[] = [];
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
    const m = midpoint(pts[i].lon, pts[j].lon);
    rows.push({ label: `${pts[i].glyph}/${pts[j].glyph} ${pts[i].name}/${pts[j].name}`, value: formatLon(m) });
  }
  return { headline: `${rows.length} midpoints.`, lead: 'A midpoint is the sensitive point halfway between two planets. Whatever touches it touches both.', blocks: [{ kind: 'rows', rows }] };
}

function sunMoon(v: Values): Result {
  const { c, pts } = points(v);
  const m = midpoint(c.planets[0].lon, c.planets[1].lon);
  const hits = pts.filter((p) => p.key !== 'Sun' && p.key !== 'Moon' && dialSep(p.lon, m, 90) <= 1.5);
  return {
    headline: `Your Sun/Moon midpoint is ${formatLon(m)}.`,
    lead: 'The Sun/Moon midpoint blends who you are with what you need. It’s considered a key point for relationships and inner harmony.',
    blocks: [
      { kind: 'text', title: signOf(m), body: [`Inner harmony for you looks ${SIGN[signOf(m)].style}.`] },
      { kind: 'rows', title: 'Planets on it (90° dial, 1.5°)', rows: hits.length ? hits.map((p) => ({ glyph: p.glyph, label: p.name, value: formatLon(p.lon), note: `Your ${PLANET[p.key]?.short ?? p.name} is central to feeling whole.` })) : [{ label: 'None', value: '' }] },
    ],
  };
}

function trees(v: Values): Result {
  const { pts } = points(v);
  const rows: Row[] = pts.map((focus) => {
    const branches: string[] = [];
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
      const a = pts[i], b = pts[j];
      if (a === focus || b === focus) continue;
      const d = dialSep(focus.lon, midpoint(a.lon, b.lon), 90);
      if (d <= 1.5) branches.push(`${a.glyph}/${b.glyph} (${d.toFixed(1)}°)`);
    }
    return { glyph: focus.glyph, label: focus.name, value: branches.length ? branches.join('  ') : '—' };
  });
  return { headline: 'Your midpoint trees.', lead: 'For each point, the midpoints it sits on (90° dial, 1.5° orb). Each branch is a planetary picture.', blocks: [{ kind: 'rows', rows }] };
}

function midpointGrid(v: Values): Result {
  const { pts } = points(v);
  const cells = pts.map((a, i) => pts.map((b, j) => (j < i ? formatLon(midpoint(a.lon, b.lon)).replace(/ (\w{3})\w*$/, ' $1') : null)));
  return { headline: 'Midpoint grid.', lead: 'Each cell is the midpoint of its row and column.', blocks: [{ kind: 'grid', rows: pts, cols: pts, cells }] };
}

function pictures(v: Values): Result {
  const { pts } = points(v);
  const rows: Row[] = [];
  const n = pts.length;
  for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) for (let cI = 0; cI < n; cI++) {
    if (new Set([a, b, cI]).size < 3 || b < a) continue;
    const s = norm(pts[a].lon + pts[b].lon - pts[cI].lon);
    for (let d = 0; d < n; d++) {
      if ([a, b, cI].includes(d)) continue;
      const orb = dialSep(s, pts[d].lon, 90);
      if (orb <= 1) rows.push({ label: `${pts[a].name} + ${pts[b].name} − ${pts[cI].name} = ${pts[d].name}`, value: `${orb.toFixed(2)}°` });
    }
  }
  rows.sort((x, y) => parseFloat(x.value) - parseFloat(y.value));
  return {
    headline: `${rows.length} planetary pictures.`,
    lead: 'Planetary pictures (A + B − C = D) are the Uranian school’s formulas. Each one ties four factors together into a single story.',
    blocks: [{ kind: 'rows', rows: rows.slice(0, 60) }],
    notes: rows.length > 60 ? ['Showing the 60 tightest.'] : [],
  };
}

function harmonicChart(fixed?: number): ToolImpl {
  const meaning: Record<number, string> = {
    4: 'The 4th harmonic shows struggle, effort and how you build things in the world.',
    5: 'The 5th harmonic shows creativity, style and the things you make your own.',
    7: 'The 7th harmonic shows inspiration, imagination and what moves you.',
    9: 'The 9th harmonic (the navamsa in Vedic astrology) shows joy, fulfilment and partnership.',
  };
  return {
    inputs: fixed ? B : ['birth', 'harmonic'],
    run(v) {
      const n = fixed ?? v.harmonic;
      if (!Number.isInteger(n) || n < 1 || n > 360) throw Error('Choose a harmonic between 1 and 360.');
      const c = chartOf(v);
      const pts: Point[] = natalPoints(c).map((p) => point(p.key, p.lon * n));
      const asps = aspectsWithin(pts, { maxOrb: 4 }).filter((x) => x.type.name === 'Conjunction');
      return {
        headline: `Your ${n}th harmonic chart.`,
        lead: meaning[n] ?? `Multiplying every position by ${n} reveals aspects based on dividing the circle by ${n}.`,
        blocks: [
          { kind: 'wheel', data: { inner: pts } },
          { kind: 'rows', title: 'Conjunctions in this harmonic', rows: asps.length ? asps.map((x) => ({ label: `${x.a.name} + ${x.b.name}`, value: `${x.orb.toFixed(1)}°`, note: `In the natal chart these are linked by a multiple of ${(360 / n).toFixed(n > 9 ? 2 : 0)}°.` })) : [{ label: 'None', value: '' }] },
          { kind: 'rows', title: 'Positions', rows: pts.map((p) => ({ glyph: p.glyph, label: p.name, value: formatLon(p.lon) })) },
        ],
        notes: ['Harmonic charts are an analytical tool from John Addey’s work. Look at groupings rather than signs.'],
      };
    },
  };
}

// ---------------------------------------------------------------------------
// Uranian (Hamburg School) hypothetical points
// ---------------------------------------------------------------------------

const URANIAN_NOTE = 'Witte/Sieggrün hypothetical points; elements as published in Swiss Ephemeris seorbel.txt.';
const URANIAN_INTRO = 'In the Hamburg School of astrology, Alfred Witte and Friedrich Sieggrün used eight hypothetical points beyond Neptune. They are not real planets — each follows an imagined orbit — but Uranian astrologers read them in midpoint pictures, alongside the planets.';

const URANIAN_ABOUT: Record<Exclude<UranianId, 'Vulkanus' | 'Poseidon'>, string> = {
  Cupido: 'Cupido speaks of family, belonging, art and the groups you are part of.',
  Hades: 'Hades speaks of what is hidden, decayed or neglected — and of the past you need to clear.',
  Zeus: 'Zeus speaks of directed energy: creative drive, purpose, and the controlled use of fire.',
  Kronos: 'Kronos speaks of authority, expertise and rising above the ordinary.',
  Apollon: 'Apollon speaks of expansion, breadth, trade, science and success.',
  Admetos: 'Admetos speaks of depth, endurance, blockage and getting to the root of things.',
};

function uranianTool(id: keyof typeof URANIAN_ABOUT): ToolImpl {
  const page = pointPage(id, (c) => uranianLon(id, c.when), `${URANIAN_ABOUT[id]} ${URANIAN_INTRO}`);
  return { inputs: page.inputs, run: (v) => { const r = page.run(v); return { ...r, notes: [...(r.notes ?? []), URANIAN_NOTE] }; } };
}

function vulkanusPoseidon(v: Values): Result {
  const c = chartOf(v);
  const pts = (['Vulkanus', 'Poseidon'] as const).map((id) => point(id, uranianLon(id, c.when)));
  const contacts = aspectsAcross(pts, natalPoints(c), { maxOrb: 2 }).filter((x) => x.type.angle === 0 || x.type.angle === 180);
  return {
    headline: `Vulkanus at ${formatLon(pts[0].lon)}, Poseidon at ${formatLon(pts[1].lon)}.`,
    lead: `Vulkanus is immense force — the power to push through. Poseidon is spiritual clarity — ideas, insight and seeing the truth. ${URANIAN_INTRO}`,
    blocks: [
      { kind: 'rows', title: 'Positions', rows: pts.map((p) => ({ glyph: p.glyph, label: p.name, value: formatLon(p.lon), note: `${PLANET[p.key].theme[0].toUpperCase()}${PLANET[p.key].theme.slice(1)}, in a ${SIGN[signOf(p.lon)].style} way.` })) },
      { kind: 'rows', title: 'Close contacts (2°)', rows: contacts.length ? contacts.map((x) => ({ glyph: x.type.symbol, label: `${x.a.name} ${x.type.name.toLowerCase()} ${x.b.name}`, value: `${x.orb.toFixed(1)}°`, tone: x.type.nature })) : [{ label: 'None', value: '' }] },
    ],
    notes: [URANIAN_NOTE],
  };
}

export const harmonics: Record<string, ToolImpl> = {
  cupido: uranianTool('Cupido'),
  hades: uranianTool('Hades'),
  zeus: uranianTool('Zeus'),
  kronos: uranianTool('Kronos'),
  apollon: uranianTool('Apollon'),
  admetos: uranianTool('Admetos'),
  'vulkanus-and-poseidon': { inputs: B, run: vulkanusPoseidon },
  '90-dial': dial(90),
  '45-dial': dial(45),
  '360-dial': dial(360),
  'planetary-midpoints': { inputs: B, run: allMidpoints },
  'sun-moon-midpoint': { inputs: B, run: sunMoon },
  'midpoint-trees': { inputs: B, run: trees },
  'midpoint-aspect-grid': { inputs: B, run: midpointGrid },
  'planetary-pictures': { inputs: B, run: pictures },
  'fourth-harmonic-chart': harmonicChart(4),
  'fifth-harmonic-chart': harmonicChart(5),
  'seventh-harmonic-chart': harmonicChart(7),
  'ninth-harmonic-chart': harmonicChart(9),
  'custom-harmonic-chart': harmonicChart(),
};

export { separation, wheelOf };
