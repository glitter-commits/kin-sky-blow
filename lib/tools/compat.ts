import {
  aspectBetween, aspectsAcross, castChart, chartAt, elementOf, formatLon, houseOf, MAJOR, meanNode, modalityOf, norm,
  planets, point, signedDiff, signIndex, signOf, SIGNS, type Chart, type Point,
} from '../astro';
import { capitalise, ELEMENT, HOUSE, ordinal, PLANET, SIGN } from '../meaning';
import { formatDate, formatWhen } from '../time';
import { chartOf, natalPoints, partnerChart, placementRow, targetDate, wheelOf } from './helpers';
import type { Result, Row, ToolImpl, Values } from './types';
import { smallBodyPoint, type SmallBodyId } from '../smallbodies';

const BP: ToolImpl['inputs'] = ['birth', 'partner'];
const them = (v: Values) => v.partnerName?.trim() || 'them';
const Them = (v: Values) => capitalise(them(v));

// ---------------------------------------------------------------------------
// Sign-to-sign chemistry
// ---------------------------------------------------------------------------

const DISTANCE: Record<number, { name: string; feel: string }> = {
  0: { name: 'Same sign', feel: 'You recognise each other instantly. Easy understanding — and you share the same blind spots.' },
  1: { name: 'Neighbouring signs', feel: 'Very different styles side by side. You each have something the other is missing.' },
  2: { name: 'Sextile', feel: 'Compatible elements. Friendly, stimulating, easy to talk to.' },
  3: { name: 'Square', feel: 'Different priorities that rub. Sparks — good and bad. Growth comes from friction.' },
  4: { name: 'Trine', feel: 'The same element. A natural, comfortable flow; you “get” each other.' },
  5: { name: 'Quincunx', feel: 'You don’t quite speak the same language. Takes ongoing adjustment and curiosity.' },
  6: { name: 'Opposite signs', feel: 'Two sides of the same coin. Strong attraction and a lot to learn from each other.' },
};
export function signRelation(a: number, b: number) {
  const d = Math.abs(signIndex(a) - signIndex(b));
  return DISTANCE[Math.min(d, 12 - d)];
}

function pairTool(key: string, theirKey: string, topic: string, lead: string): ToolImpl {
  return {
    inputs: BP,
    run(v) {
      const a = chartOf(v), b = partnerChart(v);
      const pa = findPoint(a, key), pb = findPoint(b, theirKey);
      const rel = signRelation(pa.lon, pb.lon);
      const asp = aspectBetween(pa, pb, { types: MAJOR });
      const rows: Row[] = [
        { label: `Your ${pa.name}`, value: formatLon(pa.lon), note: `${SIGN[signOf(pa.lon)].style}.` },
        { label: `${capitalise(them(v) === 'them' ? 'their' : `${them(v)}’s`)} ${pb.name}`, value: formatLon(pb.lon), note: `${SIGN[signOf(pb.lon)].style}.` },
      ];
      if (key !== theirKey) {
        const pa2 = findPoint(a, theirKey), pb2 = findPoint(b, key);
        const asp2 = aspectBetween(pb2, pa2, { types: MAJOR });
        rows.push({ label: `Their ${pb2.name} & your ${pa2.name}`, value: `${signOf(pb2.lon)} · ${signOf(pa2.lon)}`, note: `${signRelation(pb2.lon, pa2.lon).name}. ${asp2 ? `A ${asp2.type.name.toLowerCase()} (${asp2.orb.toFixed(1)}°).` : ''}` });
      }
      return {
        headline: `${signOf(pa.lon)} and ${signOf(pb.lon)}: ${rel.name.toLowerCase()}.`,
        lead,
        blocks: [
          { kind: 'text', title: topic, body: [rel.feel, asp ? `Your ${pa.name} and ${them(v) === 'them' ? 'their' : them(v) + '’s'} ${pb.name} form an exact-ish ${asp.type.name.toLowerCase()} (${asp.orb.toFixed(1)}° orb) — this link is strong.` : ''].filter(Boolean) },
          { kind: 'rows', rows },
        ],
        notes: ['Compatibility is about how two styles meet, not whether a relationship is “meant to be”. Every pairing can work.'],
      };
    },
  };
}

function findPoint(c: Chart, key: string): Point {
  if (key === 'Asc') {
    if (!c.timeKnown) throw Error('Rising signs need birth times for both people.');
    return point('Asc', c.asc);
  }
  return c.planets.find((p) => p.key === key)!;
}

function elementCompat(kind: 'element' | 'modality'): ToolImpl {
  return {
    inputs: BP,
    run(v) {
      const a = chartOf(v), b = partnerChart(v);
      const of = kind === 'element' ? elementOf : modalityOf;
      const tally = (c: Chart) => {
        const t: Record<string, number> = {};
        for (const p of c.planets.slice(0, 7)) t[of(p.lon)] = (t[of(p.lon)] ?? 0) + (p.key === 'Sun' || p.key === 'Moon' ? 2 : 1);
        return t;
      };
      const ta = tally(a), tb = tally(b);
      const keys = kind === 'element' ? ['Fire', 'Earth', 'Air', 'Water'] : ['Cardinal', 'Fixed', 'Mutable'];
      const max = Math.max(...keys.map((k) => Math.max(ta[k] ?? 0, tb[k] ?? 0)));
      const topA = keys.reduce((x, y) => ((ta[y] ?? 0) > (ta[x] ?? 0) ? y : x));
      const topB = keys.reduce((x, y) => ((tb[y] ?? 0) > (tb[x] ?? 0) ? y : x));
      const gaps = keys.filter((k) => (ta[k] ?? 0) <= 1 && (tb[k] ?? 0) >= 3).map((k) => `${Them(v)} bring${them(v) === 'them' ? '' : 's'} the ${k.toLowerCase()} you’re short on.`)
        .concat(keys.filter((k) => (tb[k] ?? 0) <= 1 && (ta[k] ?? 0) >= 3).map((k) => `You bring the ${k.toLowerCase()} ${them(v)} ${them(v) === 'them' ? 'are' : 'is'} short on.`));
      return {
        headline: topA === topB ? `You’re both ${topA.toLowerCase()}-led.` : `You lead with ${topA.toLowerCase()}, ${them(v)} with ${topB.toLowerCase()}.`,
        lead: kind === 'element' ? `${ELEMENT[topA]?.gist ? `You run on ${ELEMENT[topA].gist}; ${them(v)} on ${ELEMENT[topB].gist}.` : ''}` : 'Modality shows rhythm: who starts, who sustains, who adapts.',
        blocks: [
          { kind: 'bars', title: 'You', bars: keys.map((k) => ({ label: k, value: ta[k] ?? 0, max })) },
          { kind: 'bars', title: Them(v), bars: keys.map((k) => ({ label: k, value: tb[k] ?? 0, max })) },
          { kind: 'text', title: 'Together', body: gaps.length ? gaps : ['Your balances overlap a lot: shared instincts, and shared gaps to watch for.'] },
        ],
        notes: ['Counts the seven classical planets, with the Sun and Moon weighted double.'],
      };
    },
  };
}

// ---------------------------------------------------------------------------
// Synastry
// ---------------------------------------------------------------------------

function cross(v: Values, filter?: (a: Point, b: Point) => boolean) {
  const a = chartOf(v), b = partnerChart(v);
  const pa = natalPoints(a), pb = natalPoints(b);
  const list = aspectsAcross(pa, pb, { orbScale: 0.8 }).filter((x) => !filter || filter(x.a, x.b));
  return { a, b, list };
}

const synRow = (v: Values) => (x: ReturnType<typeof cross>['list'][number]): Row => ({
  glyph: x.type.symbol,
  label: `Your ${x.a.name} ${x.type.name.toLowerCase()} ${them(v) === 'them' ? 'their' : them(v) + '’s'} ${x.b.name}`,
  value: `${x.orb.toFixed(1)}°`,
  note: `Your ${PLANET[x.a.key]?.short ?? x.a.name} ${x.type.nature === 'easy' ? 'flows easily with' : x.type.nature === 'hard' ? 'is challenged by' : 'is fused with'} their ${PLANET[x.b.key]?.short ?? x.b.name}.`,
  tone: x.type.nature,
});

function synastry(v: Values): Result {
  const { a, b, list } = cross(v);
  const easy = list.filter((x) => x.type.nature === 'easy').length, hard = list.filter((x) => x.type.nature === 'hard').length;
  return {
    headline: `${list.length} connections between you: ${easy} flowing, ${hard} challenging.`,
    lead: 'Synastry overlays two charts. Flowing aspects feel easy; challenging ones create spark and growth. Most lasting relationships have both.',
    blocks: [
      wheelOf(a, { outer: natalPoints(b, false), innerLabel: 'You', outerLabel: Them(v) }),
      { kind: 'rows', title: 'Strongest links', rows: list.slice(0, 30).map(synRow(v)) },
    ],
  };
}

function synastryGrid(v: Values): Result {
  const a = chartOf(v), b = partnerChart(v);
  const pa = natalPoints(a), pb = natalPoints(b);
  const cells = pa.map((x) => pb.map((y) => aspectBetween(x, y, { orbScale: 0.8 })?.type.symbol ?? null));
  const tones = pa.map((x) => pb.map((y) => aspectBetween(x, y, { orbScale: 0.8 })?.type.nature ?? null));
  return { headline: 'Your synastry grid.', lead: `Rows: you. Columns: ${them(v)}.`, blocks: [{ kind: 'grid', rows: pa, cols: pb, cells, tones }] };
}

function overlays(v: Values): Result {
  const a = chartOf(v), b = partnerChart(v);
  const rows: Row[] = [];
  if (a.timeKnown) for (const p of natalPoints(b, false)) { const h = houseOf(p.lon, a.cusps); rows.push({ glyph: p.glyph, label: `Their ${p.name} → your ${ordinal(h)} house`, value: formatLon(p.lon), note: `They light up ${HOUSE[h - 1].area} for you.` }); }
  const rows2: Row[] = [];
  if (b.timeKnown) for (const p of natalPoints(a, false)) { const h = houseOf(p.lon, b.cusps); rows2.push({ glyph: p.glyph, label: `Your ${p.name} → their ${ordinal(h)} house`, value: formatLon(p.lon), note: `You light up ${HOUSE[h - 1].area} for them.` }); }
  if (!rows.length && !rows2.length) throw Error('House overlays need at least one birth time.');
  return {
    headline: 'Where you land in each other’s lives.',
    lead: 'House overlays show which areas of life each person activates for the other.',
    blocks: [...(rows.length ? [{ kind: 'rows' as const, title: `${Them(v)} in your houses`, rows }] : []), ...(rows2.length ? [{ kind: 'rows' as const, title: `You in ${them(v) === 'them' ? 'their' : them(v) + '’s'} houses`, rows: rows2 }] : [])],
  };
}

function themed(title: string, lead: string, keysA: string[], keysB: string[] | null = null): ToolImpl {
  return {
    inputs: BP,
    run(v) {
      const { list } = cross(v, (a, b) => (keysA.includes(a.key) && (keysB ?? keysA).includes(b.key)) || (keysA.includes(b.key) && (keysB ?? keysA).includes(a.key)));
      return {
        headline: list.length ? `${list.length} ${title.toLowerCase()} link${list.length > 1 ? 's' : ''}.` : `No ${title.toLowerCase()} links.`,
        lead,
        blocks: [{ kind: 'rows', rows: list.length ? list.map(synRow(v)) : [{ label: 'None within orb', value: '', note: 'This theme may be expressed in other ways between you.' }] }],
      };
    },
  };
}

function outerRelationship(planet: string, lead: string): ToolImpl {
  return {
    inputs: BP,
    run(v) {
      const { list } = cross(v, (a, b) => a.key === planet || b.key === planet);
      return {
        headline: list.length ? `${planet} links you in ${list.length} way${list.length > 1 ? 's' : ''}.` : `No major ${planet} contacts.`,
        lead,
        blocks: [{ kind: 'rows', rows: list.length ? list.map(synRow(v)) : [{ label: 'None', value: '', note: `${planet}’s themes are quieter between you.` }] }],
        notes: planet !== 'Saturn' ? [`${planet} moves slowly, so people of similar age share its position. Contacts to personal planets and angles matter most.`] : [],
      };
    },
  };
}

function nodal(v: Values): Result {
  const { list } = cross(v, (a, b) => a.key === 'NorthNode' || b.key === 'NorthNode');
  const a = chartOf(v), b = partnerChart(v);
  const sn = [point('SouthNode', a.points[0].lon + 180), point('SouthNode', b.points[0].lon + 180)];
  const snHits = [
    ...aspectsAcross([sn[0]], natalPoints(b), { maxOrb: 4 }).filter((x) => x.type.name === 'Conjunction').map((x) => `Their ${x.b.name} sits on your South Node: an old, familiar feeling.`),
    ...aspectsAcross([sn[1]], natalPoints(a), { maxOrb: 4 }).filter((x) => x.type.name === 'Conjunction').map((x) => `Your ${x.b.name} sits on their South Node: they may feel they’ve known you forever.`),
  ];
  return {
    headline: list.length ? 'Your nodes are entwined.' : 'No strong nodal ties.',
    lead: 'Contacts to the North Node feel like growth and destiny; to the South Node, familiarity — sometimes too much.',
    blocks: [{ kind: 'rows', rows: list.length ? list.map(synRow(v)) : [{ label: 'None', value: '' }] }, ...(snHits.length ? [{ kind: 'text' as const, title: 'South Node contacts', body: snHits }] : [])],
  };
}

function vertexSyn(v: Values): Result {
  const a = chartOf(v), b = partnerChart(v);
  if (!a.timeKnown && !b.timeKnown) throw Error('The Vertex needs at least one birth time.');
  const rows: Row[] = [];
  if (a.timeKnown) for (const x of aspectsAcross([point('Vertex', a.vertex)], natalPoints(b), { maxOrb: 2 }).filter((x) => x.type.angle === 0 || x.type.angle === 180)) rows.push({ label: `Their ${x.b.name} ${x.type.name.toLowerCase()} your Vertex`, value: `${x.orb.toFixed(1)}°`, note: 'A fated-feeling meeting — they arrive at a turning point in your life.' });
  if (b.timeKnown) for (const x of aspectsAcross([point('Vertex', b.vertex)], natalPoints(a), { maxOrb: 2 }).filter((x) => x.type.angle === 0 || x.type.angle === 180)) rows.push({ label: `Your ${x.b.name} ${x.type.name.toLowerCase()} their Vertex`, value: `${x.orb.toFixed(1)}°`, note: 'You may feel like destiny to them.' });
  return { headline: rows.length ? 'There’s a Vertex connection.' : 'No Vertex contacts.', lead: 'The Vertex is often active in relationships that feel fated. Conjunctions and oppositions within 2° count here.', blocks: [{ kind: 'rows', rows: rows.length ? rows : [{ label: 'None', value: '' }] }] };
}

// ---------------------------------------------------------------------------
// Relationship charts
// ---------------------------------------------------------------------------

const mid = (a: number, b: number) => norm(a + signedDiff(b, a) / 2);

function compositeOf(a: Chart, b: Chart) {
  const pl = a.planets.map((p, i) => point(p.key, mid(p.lon, b.planets[i].lon)));
  const both = a.timeKnown && b.timeKnown;
  const mc = mid(a.mc, b.mc);
  let asc = mid(a.asc, b.asc);
  if (both && signedDiff(asc, mc) < 0) asc = norm(asc + 180); // keep the Ascendant east of the MC
  const cusps = Array.from({ length: 12 }, (_, i) => norm(signIndex(asc) * 30 + i * 30));
  return { planets: pl, asc: both ? asc : undefined, mc: both ? mc : undefined, cusps: both ? cusps : undefined, node: point('NorthNode', mid(a.points[0].lon, b.points[0].lon)) };
}

function composite(v: Values): Result {
  const a = chartOf(v), b = partnerChart(v);
  const c = compositeOf(a, b);
  const sun = signOf(c.planets[0].lon), moon = signOf(c.planets[1].lon);
  return {
    headline: `Your relationship is a ${sun} Sun with a ${moon} Moon.`,
    lead: 'A composite chart blends two charts into one, using the midpoint of each pair of planets. It describes the relationship as its own living thing.',
    blocks: [
      { kind: 'wheel', data: { inner: [...c.planets, c.node], asc: c.asc, mc: c.mc, cusps: c.cusps } },
      { kind: 'text', title: 'The relationship’s character', body: [`Its purpose looks ${SIGN[sun].style}. Emotionally, it needs to feel ${SIGN[moon].style}.`, c.asc != null ? `To the outside world you come across as ${SIGN[signOf(c.asc)].style} (${signOf(c.asc)} rising).` : ''].filter(Boolean) },
      { kind: 'rows', title: 'Composite positions', rows: c.planets.map((p) => ({ glyph: p.glyph, label: p.name, value: formatLon(p.lon) + (c.cusps ? ` · ${ordinal(houseOf(p.lon, c.cusps))}` : '') })) },
    ],
    notes: ['Midpoint composite, nearer midpoints. Whole-sign houses from the composite Ascendant.'],
  };
}

function davison(v: Values): Result {
  const a = chartOf(v), b = partnerChart(v);
  const when = new Date((+a.when + +b.when) / 2);
  const pa = a.birth.place!, pb = b.birth.place!;
  if (!pa || !pb) throw Error('The Davison chart needs both birthplaces.');
  const place = { name: 'Midpoint', lat: (pa.lat + pb.lat) / 2, lon: mid(pa.lon + 180, pb.lon + 180) - 180, tz: 'UTC' };
  const c = chartAt(when, place, v.system, { date: '', time: '', timeKnown: a.timeKnown && b.timeKnown, place });
  return {
    headline: `Your Davison chart: ${signOf(c.planets[0].lon)} Sun, ${signOf(c.planets[1].lon)} Moon.`,
    lead: `A real chart for the moment halfway between your births (${formatWhen(when, 'UTC', true)} UTC), at the place halfway between your birthplaces.`,
    blocks: [wheelOf(c), { kind: 'rows', title: 'Davison positions', rows: c.planets.map((p) => placementRow(c, p)) }],
  };
}

function progressedSyn(v: Values): Result {
  const a = chartOf(v), b = partnerChart(v);
  const at = targetDate(v);
  const prog = (c: Chart) => planets(new Date(+c.when + ((+at - +c.when) / (365.2422 * 86400000)) * 86400000)).slice(0, 7);
  const pa = prog(a), pb = prog(b);
  const list = aspectsAcross(pa, pb, { maxOrb: 1.5 });
  return {
    headline: list.length ? `${list.length} progressed connections right now.` : 'No close progressed links right now.',
    lead: 'Progressed synastry compares how you’ve each grown. Links here show what’s alive between you in this chapter.',
    blocks: [{ kind: 'rows', rows: list.length ? list.map((x) => ({ glyph: x.type.symbol, label: `Your p.${x.a.name} ${x.type.name.toLowerCase()} their p.${x.b.name}`, value: `${x.orb.toFixed(2)}°`, tone: x.type.nature })) : [{ label: 'None within 1.5°', value: '' }] }],
  };
}

function compositeTransits(v: Values): Result {
  const a = chartOf(v), b = partnerChart(v);
  const c = compositeOf(a, b);
  const at = targetDate(v);
  const sky = planets(at).filter((p) => !['Moon'].includes(p.key));
  const list = aspectsAcross(sky, c.planets, { maxOrb: 2 });
  return {
    headline: list.length ? `${list.length} transit${list.length > 1 ? 's' : ''} to your relationship right now.` : 'Quiet skies for the relationship.',
    lead: `Planets on ${formatDate(at)} against your composite chart — the relationship’s own weather.`,
    blocks: [{ kind: 'rows', rows: list.map((x) => ({ glyph: x.type.symbol, label: `${x.a.name} ${x.type.name.toLowerCase()} composite ${x.b.name}`, value: `${x.orb.toFixed(1)}°`, tone: x.type.nature })) }],
  };
}

// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Juno and Chiron between two charts
// ---------------------------------------------------------------------------

const PERSONAL_KEYS = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'Asc', 'MC'];

function smallBodyCompat(id: SmallBodyId, body: string, lead: string, empty: string, phrase: Record<'easy' | 'hard' | 'neutral', string>): ToolImpl {
  return {
    inputs: BP,
    run(v) {
      const a = chartOf(v), b = partnerChart(v);
      const personal = (c: typeof a) => natalPoints(c).filter((p) => PERSONAL_KEYS.includes(p.key));
      const theirs = them(v) === 'them' ? 'their' : `${them(v)}’s`;
      const row = (mine: boolean) => (x: ReturnType<typeof aspectsAcross>[number]): Row => ({
        glyph: x.type.symbol,
        label: mine ? `Your ${body} ${x.type.name.toLowerCase()} ${theirs} ${x.b.name}` : `${capitalise(theirs)} ${body} ${x.type.name.toLowerCase()} your ${x.b.name}`,
        value: `${x.orb.toFixed(1)}°`,
        note: `${(phrase[x.type.nature as 'easy' | 'hard' | 'neutral'] ?? phrase.neutral).replace('WHO', mine ? 'you need' : them(v) === 'them' ? 'they need' : `${them(v)} needs`)} ${mine ? 'their' : 'your'} ${PLANET[x.b.key]?.short ?? x.b.name}.`,
        tone: x.type.nature,
      });
      const mineList = aspectsAcross([smallBodyPoint(id, a.when)], personal(b), { maxOrb: 3 }).map(row(true));
      const theirList = aspectsAcross([smallBodyPoint(id, b.when)], personal(a), { maxOrb: 3 }).map(row(false));
      const all = [...mineList, ...theirList].sort((x, y) => parseFloat(x.value) - parseFloat(y.value));
      return {
        headline: all.length ? `${all.length} ${body} link${all.length > 1 ? 's' : ''} between you.` : `No close ${body} links between you.`,
        lead,
        blocks: [
          { kind: 'rows', title: `Your ${body}`, rows: mineList.length ? mineList : [{ label: 'No close contacts', value: '', note: empty }] },
          { kind: 'rows', title: `${capitalise(theirs)} ${body}`, rows: theirList.length ? theirList : [{ label: 'No close contacts', value: '', note: empty }] },
        ],
        notes: ['Major aspects within 3° to the planets and, when the birth time is known, the Ascendant and Midheaven.', 'Positions integrated from JPL Horizons data (available for 1900–2100).'],
      };
    },
  };
}

export const compat: Record<string, ToolImpl> = {
  'juno-compatibility': smallBodyCompat('juno', 'Juno',
    'Juno is the asteroid of commitment: what you each need for a promise to feel fair and lasting. When one person’s Juno touches the other’s planets, that person can feel like “the kind of partner I need”, or show where expectations rub.',
    'Commitment needs may be met in other ways between you.',
    { easy: 'What WHO in commitment flows easily with', hard: 'What WHO in commitment is tested by', neutral: 'What WHO in commitment is bound up with' }),
  'chiron-synastry': smallBodyCompat('chiron', 'Chiron',
    'Chiron marks a tender spot. Where one person’s Chiron touches the other’s planets, you may brush against old hurts — and, handled gently, help each other heal. Go softly with these.',
    'Old wounds are less likely to be stirred directly.',
    { easy: 'An old hurt can soften alongside', hard: 'An old hurt may be pressed on by', neutral: 'An old hurt is closely tied to' }),
  'synastry-chart': { inputs: BP, run: synastry },
  'composite-chart': { inputs: BP, run: composite },
  'davison-relationship-chart': { inputs: BP, run: davison },
  'synastry-aspect-grid': { inputs: BP, run: synastryGrid },
  'synastry-house-overlays': { inputs: BP, run: overlays },
  'sun-sun-compatibility': pairTool('Sun', 'Sun', 'Core selves', 'How your basic natures meet.'),
  'moon-moon-compatibility': pairTool('Moon', 'Moon', 'Emotional rhythm', 'Whether your emotional needs and ways of comforting line up.'),
  'venus-mars-compatibility': pairTool('Venus', 'Mars', 'Attraction', 'The classic chemistry check: how one person’s desire meets the other’s way of loving.'),
  'mercury-compatibility': pairTool('Mercury', 'Mercury', 'Talking and thinking', 'How easily you understand each other — and how you argue.'),
  'ascendant-compatibility': pairTool('Asc', 'Asc', 'First impressions', 'How your outward styles meet.'),
  'element-compatibility': elementCompat('element'),
  'modality-compatibility': elementCompat('modality'),
  'emotional-compatibility': themed('Emotional', 'Moon contacts between your charts: who soothes whom, and where feelings get stirred.', ['Moon'], ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'Asc']),
  'communication-compatibility': themed('Communication', 'Mercury contacts: how ideas, jokes and disagreements move between you.', ['Mercury'], ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'Asc']),
  'romantic-attraction-aspects': themed('Attraction', 'Venus and Mars contacts with each other and the luminaries: the spark.', ['Venus', 'Mars'], ['Venus', 'Mars', 'Sun', 'Moon', 'Asc']),
  'saturn-relationship-aspects': outerRelationship('Saturn', 'Saturn contacts are the glue — commitment, responsibility, sometimes heaviness. Long relationships usually have some.'),
  'pluto-relationship-aspects': outerRelationship('Pluto', 'Pluto contacts are intense, magnetic and transformative. Handle with honesty.'),
  'neptune-relationship-aspects': outerRelationship('Neptune', 'Neptune contacts are dreamy and romantic — and can blur what’s real. Keep your eyes open.'),
  'uranus-relationship-aspects': outerRelationship('Uranus', 'Uranus contacts are electric and freeing — and unpredictable. Leave room to breathe.'),
  'nodal-synastry': { inputs: BP, run: nodal },
  'vertex-synastry': { inputs: BP, run: vertexSyn },
  'progressed-synastry': { inputs: ['birth', 'partner', 'date'], run: progressedSyn },
  'composite-transits': { inputs: ['birth', 'partner', 'date'], run: compositeTransits },
};

export { castChart, meanNode, SIGNS };
