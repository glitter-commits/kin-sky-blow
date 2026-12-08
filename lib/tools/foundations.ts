import {
  anglesOf, aspectBetween, aspectsWithin, ASPECTS, degreeInSign, ELEMENTS, elementOf, formatLon, HOUSE_SYSTEMS,
  houseCusps, houseOf, MAJOR, MODALITIES, modalityOf, norm, PLANETS, polarityOf, separation, signedDiff,
  signIndex, signOf, SIGNS, point, type Chart, type Planet, type Point, type Sign,
} from '../astro';
import {
  capitalise, ELEMENT, HOUSE, list, MODALITY, ordinal, PLANET, RULERS, SIGN,
} from '../meaning';
import {
  aspectRows, birthSummary, chartOf, housePhrase, natalPoints, placementRow, retro, signParagraph, timeWarning, wheelOf,
} from './helpers';
import type { Block, Result, Row, ToolImpl, Values } from './types';

const B: ToolImpl['inputs'] = ['birth'];

// ---------------------------------------------------------------------------
// The full chart and the big three
// ---------------------------------------------------------------------------

function natal(v: Values): Result {
  const c = chartOf(v);
  const sun = signOf(c.planets[0].lon), moon = signOf(c.planets[1].lon);
  const rising = c.timeKnown ? signOf(c.asc) : null;
  const aspects = aspectsWithin(natalPoints(c));
  return {
    headline: `${sun} Sun, ${moon} Moon${rising ? `, ${rising} rising` : ''}.`,
    lead: birthSummary(c),
    blocks: [
      wheelOf(c),
      {
        kind: 'text', title: 'In a sentence',
        body: [
          `At heart you’re ${SIGN[sun].style} (${sun} Sun). Emotionally you’re ${SIGN[moon].style} (${moon} Moon).` +
          (rising ? ` People first meet someone ${SIGN[rising].style} (${rising} rising).` : ''),
        ],
      },
      { kind: 'rows', title: 'Planets', rows: [...c.planets, c.points[0], c.points[2]].map((p) => placementRow(c, p)) },
      ...(c.timeKnown ? [{
        kind: 'rows' as const, title: 'Angles',
        rows: anglesOf(c).map((p) => ({ glyph: p.glyph, label: p.name, value: formatLon(p.lon), note: capitalise(PLANET[p.key].theme) + '.' })),
      }] : []),
      ...(c.timeKnown ? [{
        kind: 'rows' as const, title: `Houses (${houseName(c)})`,
        rows: c.cusps.map((x, i) => ({ label: `${ordinal(i + 1)} house`, value: formatLon(x), note: capitalise(HOUSE[i].area) + '.' })),
      }] : []),
      { kind: 'rows', title: 'Strongest aspects', intro: 'Tightest first. The smaller the orb, the louder the conversation.', rows: aspectRows(aspects, true, 12) },
    ],
    notes: [...timeWarning(c), 'Tropical zodiac. Change the house system under “Settings” on the form.'],
  };
}

const houseName = (c: Chart) => HOUSE_SYSTEMS.find((h) => h.id === c.system)?.name ?? c.system;

function bigThree(v: Values): Result {
  const c = chartOf(v);
  const sun = c.planets[0], moon = c.planets[1];
  const blocks: Block[] = [
    { kind: 'text', title: `☉ Sun in ${signOf(sun.lon)} — who you are becoming`, body: signParagraph('Sun', sun.lon) },
    { kind: 'text', title: `☽ Moon in ${signOf(moon.lon)} — what you need`, body: signParagraph('Moon', moon.lon) },
  ];
  if (c.timeKnown) blocks.push({ kind: 'text', title: `↑ ${signOf(c.asc)} rising — how you show up`, body: signParagraph('Asc', c.asc) });
  return {
    headline: `${signOf(sun.lon)} Sun, ${signOf(moon.lon)} Moon${c.timeKnown ? `, ${signOf(c.asc)} rising` : ''}.`,
    lead: 'Your Sun, Moon and rising sign are the quickest sketch of a chart: your core, your heart, and your front door.',
    blocks,
    notes: timeWarning(c),
  };
}

// ---------------------------------------------------------------------------
// Single placements
// ---------------------------------------------------------------------------

function anglePage(key: 'Asc' | 'MC' | 'Dsc' | 'IC'): ToolImpl {
  return {
    inputs: B,
    run(v) {
      const c = chartOf(v);
      if (!c.timeKnown) throw Error('Angles depend on the exact birth time and place. Add your birth time to see this one.');
      const lon = { Asc: c.asc, MC: c.mc, Dsc: c.dsc, IC: c.ic }[key];
      const sign = signOf(lon);
      const ruler = RULERS[sign];
      const rulerPoint = c.planets.find((p) => p.key === ruler.modern)!;
      return {
        headline: `Your ${point(key, lon).name} is ${formatLon(lon)}.`,
        lead: capitalise(PLANET[key].theme) + '.',
        blocks: [
          { kind: 'text', title: `${sign}: ${SIGN[sign].tagline}`, body: signParagraph(key, lon).slice(1) },
          {
            kind: 'rows', title: 'Follow the thread',
            rows: [{
              glyph: rulerPoint.glyph, label: `Ruled by ${ruler.modern}${ruler.traditional !== ruler.modern ? ` (traditionally ${ruler.traditional})` : ''}`,
              value: formatLon(rulerPoint.lon) + ` · ${ordinal(houseOf(rulerPoint.lon, c.cusps))} house`,
              note: `Look to ${ruler.modern} to see where this part of your life gets played out.`,
            }],
          },
        ],
      };
    },
  };
}

function planetSign(key: Planet): ToolImpl {
  return {
    inputs: B,
    run(v) {
      const c = chartOf(v);
      const p = c.planets.find((x) => x.key === key)!;
      const sign = signOf(p.lon);
      const house = housePhrase(c, p.lon);
      const asps = aspectsWithin(natalPoints(c)).filter((x) => x.a.key === key || x.b.key === key);
      const body = signParagraph(key, p.lon);
      if (p.speed! < 0) body.push(`${key} was retrograde when you were born: its themes tend to turn inward first — reflective, revisited, done your own way.`);
      return {
        headline: `Your ${key} is in ${sign}${retro(p)}.`,
        lead: `${formatLon(p.lon)}${house ? ` · ${house}` : ''}`,
        blocks: [
          { kind: 'text', title: `${p.glyph} ${key} in ${sign}`, body },
          ...(house ? [{ kind: 'text' as const, title: 'Where it plays out', body: [`In your ${house}. This is the area of life where your ${PLANET[key].short} gets most of its practice.`] }] : []),
          { kind: 'rows', title: `${key}’s conversations`, rows: asps.length ? aspectRows(asps) : [{ label: 'No major aspects', value: '', note: 'An unaspected planet often acts on its own terms — vivid, but harder to integrate.' }] },
        ],
        notes: key === 'Moon' ? timeWarning(c) : [],
      };
    },
  };
}

// ---------------------------------------------------------------------------
// Rulers, dominance and balance
// ---------------------------------------------------------------------------

const WEIGHT: Record<string, number> = {
  Sun: 3, Moon: 3, Mercury: 2, Venus: 2, Mars: 2, Jupiter: 1.5, Saturn: 1.5, Uranus: 0.5, Neptune: 0.5, Pluto: 0.5, Asc: 3, MC: 1,
};

function weighted(c: Chart) {
  const pts: Point[] = [...c.planets, ...(c.timeKnown ? anglesOf(c).slice(0, 2) : [])];
  return pts.map((p) => ({ p, w: WEIGHT[p.key] ?? 1 }));
}

function chartRuler(v: Values): Result {
  const c = chartOf(v);
  if (!c.timeKnown) throw Error('The chart ruler comes from your rising sign, which needs a birth time.');
  const sign = signOf(c.asc);
  const r = RULERS[sign];
  const rows = [...new Set([r.traditional, r.modern])].map((key) => {
    const p = c.planets.find((x) => x.key === key)!;
    return { ...placementRow(c, p), label: `${p.name}${r.traditional !== r.modern ? (key === r.modern ? ' (modern)' : ' (traditional)') : ''}` };
  });
  const main = c.planets.find((x) => x.key === r.traditional)!;
  return {
    headline: `${r.traditional} rules your chart.`,
    lead: `With ${sign} rising, ${r.traditional} is the captain of your chart — its condition colours your whole life story.`,
    blocks: [
      { kind: 'rows', title: 'Your chart ruler', rows },
      { kind: 'text', title: 'What to look at', body: [`${r.traditional} sits in your ${housePhrase(c, main.lon)}. That’s an area of life you’re steered towards again and again.`, `${capitalise(PLANET[r.traditional].theme)} — this is your main theme.`] },
    ],
  };
}

function dominantPlanet(v: Values): Result {
  const c = chartOf(v);
  const pts = natalPoints(c);
  const aspects = aspectsWithin(pts);
  const rows = c.planets.map((p) => {
    let score = 0;
    const why: string[] = [];
    if (c.timeKnown && RULERS[signOf(c.asc)].traditional === p.key) { score += 4; why.push('chart ruler'); }
    if (RULERS[signOf(c.planets[0].lon)].modern === p.key) { score += 2; why.push('rules your Sun sign'); }
    if (RULERS[signOf(p.lon)].traditional === p.key || RULERS[signOf(p.lon)].modern === p.key) { score += 3; why.push('in its own sign'); }
    if (EXALT[p.key]?.sign === signOf(p.lon)) { score += 2; why.push('exalted'); }
    if (c.timeKnown) {
      const angle = [c.asc, c.mc, c.dsc, c.ic].some((a) => separation(a, p.lon) < 8);
      if (angle) { score += 4; why.push('on an angle'); }
      else if ([1, 4, 7, 10].includes(houseOf(p.lon, c.cusps))) { score += 2; why.push('angular house'); }
    }
    const n = aspects.filter((a) => a.a.key === p.key || a.b.key === p.key).length;
    score += n * 0.75;
    if (n) why.push(`${n} aspect${n > 1 ? 's' : ''}`);
    if (p.key === 'Sun' || p.key === 'Moon') score += 1;
    return { p, score, why };
  }).sort((a, b) => b.score - a.score);
  const top = rows[0];
  const max = rows[0].score;
  return {
    headline: `${top.p.key} is your loudest planet.`,
    lead: `${capitalise(PLANET[top.p.key].theme)} — expect this to run through your life like a signature.`,
    blocks: [{ kind: 'bars', title: 'Planetary strength', intro: 'A simple, transparent score: rulership, dignity, angularity and aspects.', bars: rows.map((r) => ({ label: `${r.p.glyph} ${r.p.key}`, value: r.score, max, note: r.why.join(', ') })) }],
    notes: ['There is no single agreed method for dominance. This is one reasonable recipe, shown openly.'],
  };
}

function dominantSign(v: Values): Result {
  const c = chartOf(v);
  const score = Array(12).fill(0) as number[];
  for (const { p, w } of weighted(c)) score[signIndex(p.lon)] += w;
  const order = score.map((s, i) => ({ s, i })).sort((a, b) => b.s - a.s);
  const top = SIGNS[order[0].i];
  return {
    headline: `${top} is your most emphasised sign.`,
    lead: `Even if it isn’t your Sun sign, ${top}’s style — ${SIGN[top].style} — shows up a lot in you.`,
    blocks: [{ kind: 'bars', title: 'Sign emphasis', bars: order.filter((x) => x.s > 0).map((x) => ({ label: SIGNS[x.i], value: x.s, max: order[0].s })) }],
    notes: ['Weights: Sun, Moon and Ascendant 3; Mercury, Venus, Mars 2; Jupiter, Saturn 1.5; outer planets 0.5; Midheaven 1.'],
  };
}

function dominantHouse(v: Values): Result {
  const c = chartOf(v);
  if (!c.timeKnown) throw Error('Houses need a birth time.');
  const score = Array(12).fill(0) as number[];
  for (const p of c.planets) score[houseOf(p.lon, c.cusps) - 1] += WEIGHT[p.key];
  const order = score.map((s, i) => ({ s, i })).sort((a, b) => b.s - a.s);
  const top = order[0].i;
  return {
    headline: `Your ${ordinal(top + 1)} house is busiest.`,
    lead: `Life keeps bringing you back to ${HOUSE[top].area}.`,
    blocks: [{ kind: 'bars', title: 'House emphasis', bars: order.filter((x) => x.s > 0).map((x) => ({ label: `${ordinal(x.i + 1)} · ${HOUSE[x.i].name}`, value: x.s, max: order[0].s })) }],
  };
}

function balance(kind: 'element' | 'modality' | 'polarity'): ToolImpl {
  return {
    inputs: B,
    run(v) {
      const c = chartOf(v);
      const keys: string[] = kind === 'element' ? [...ELEMENTS] : kind === 'modality' ? [...MODALITIES] : ['Yang', 'Yin'];
      const of = kind === 'element' ? elementOf : kind === 'modality' ? modalityOf : polarityOf;
      const totals = Object.fromEntries(keys.map((k) => [k, 0])) as Record<string, number>;
      const who = Object.fromEntries(keys.map((k) => [k, [] as string[]])) as Record<string, string[]>;
      for (const { p, w } of weighted(c)) { totals[of(p.lon)] += w; who[of(p.lon)].push(p.key === 'Asc' ? 'Ascendant' : p.key === 'MC' ? 'Midheaven' : p.key); }
      const sorted = keys.slice().sort((a, b) => totals[b] - totals[a]);
      const sum = keys.reduce((a, k) => a + totals[k], 0);
      const max = totals[sorted[0]];
      const body: string[] = [];
      if (kind === 'element') {
        body.push(ELEMENT[sorted[0]].lots);
        const low = sorted.filter((k) => totals[k] / sum < 0.12);
        for (const k of low) body.push(`Little ${k.toLowerCase()} (${ELEMENT[k].gist}): ${ELEMENT[k].little}`);
      } else if (kind === 'modality') body.push(MODALITY[sorted[0]].lots);
      else body.push(sorted[0] === 'Yang'
        ? 'More yang (fire and air): outward, initiating, expressive. You process by doing and talking.'
        : 'More yin (earth and water): inward, receptive, steady. You process by feeling and absorbing.');
      return {
        headline: `${sorted[0]} leads your chart.`,
        blocks: [
          { kind: 'bars', title: `${capitalise(kind)} balance`, bars: sorted.map((k) => ({ label: k, value: totals[k], max, note: who[k].join(', ') || '—' })) },
          { kind: 'text', title: 'What it means', body },
        ],
        notes: ['Weights: Sun, Moon and Ascendant 3; Mercury, Venus, Mars 2; Jupiter, Saturn 1.5; outer planets 0.5; Midheaven 1.'],
      };
    },
  };
}

// ---------------------------------------------------------------------------
// Tables
// ---------------------------------------------------------------------------

function positionsTable(v: Values): Result {
  const c = chartOf(v);
  const pts = [...c.planets, ...c.points];
  return {
    headline: 'Every planet, to the minute.',
    lead: birthSummary(c),
    blocks: [{
      kind: 'rows', title: 'Positions', columns: ['Point', 'Position · house · daily motion'],
      rows: pts.map((p) => ({
        glyph: p.glyph, label: p.name,
        value: `${formatLon(p.lon)}${retro(p)}${c.timeKnown ? ` · ${ordinal(houseOf(p.lon, c.cusps))}` : ''} · ${(p.speed ?? 0) >= 0 ? '+' : ''}${(p.speed ?? 0).toFixed(3)}°/day`,
      })),
    }, ...(c.timeKnown ? [{ kind: 'rows' as const, title: 'Angles', rows: anglesOf(c).map((p) => ({ glyph: p.glyph, label: p.name, value: formatLon(p.lon) })) }] : [])],
    notes: ['Geocentric, apparent positions on the true ecliptic of date. Nodes and Lilith are mean positions.', ...timeWarning(c)],
  };
}

function cuspsTable(v: Values): Result {
  const c = chartOf(v);
  if (!c.timeKnown) throw Error('House cusps need a birth time.');
  return {
    headline: `${houseName(c)} houses.`,
    blocks: [{
      kind: 'rows', title: 'Cusps',
      rows: c.cusps.map((x, i) => {
        const inside = c.planets.filter((p) => houseOf(p.lon, c.cusps) === i + 1).map((p) => p.glyph).join(' ');
        return { label: `${ordinal(i + 1)} · ${HOUSE[i].name}`, value: formatLon(x) + (inside ? `  ${inside}` : ''), note: capitalise(HOUSE[i].area) + '.' };
      }),
    }],
    notes: [HOUSE_SYSTEMS.find((h) => h.id === c.system)!.note],
  };
}

function natalAspects(v: Values): Result {
  const c = chartOf(v);
  const list = aspectsWithin(natalPoints(c), { types: ASPECTS.slice(0, 6) });
  const easy = list.filter((x) => x.type.nature === 'easy').length;
  const hard = list.filter((x) => x.type.nature === 'hard').length;
  return {
    headline: `${list.length} aspects: ${easy} flowing, ${hard} challenging.`,
    lead: hard > easy ? 'More tension than ease — a chart built for growth through effort.' : easy > hard ? 'More ease than tension — natural talents that reward a bit of push.' : 'A fair mix of ease and tension.',
    blocks: [{ kind: 'rows', title: 'Aspects', rows: aspectRows(list) }],
    notes: ['Orbs: 8° conjunction and opposition, 7° square and trine, 4° sextile, 3° quincunx — a degree tighter when neither planet is the Sun or Moon.'],
  };
}

function aspectGrid(v: Values): Result {
  const c = chartOf(v);
  const pts = natalPoints(c);
  const cells = pts.map((a, i) => pts.map((b, j) => (j < i ? aspectBetween(a, b, { types: ASPECTS.slice(0, 6) })?.type.symbol ?? null : null)));
  const tones = pts.map((a, i) => pts.map((b, j) => (j < i ? aspectBetween(a, b, { types: ASPECTS.slice(0, 6) })?.type.nature ?? null : null)));
  return { headline: 'Your aspect grid.', lead: 'Read across and down: each symbol is a conversation between two planets.', blocks: [{ kind: 'grid', rows: pts, cols: pts, cells, tones }] };
}

// ---------------------------------------------------------------------------
// Patterns
// ---------------------------------------------------------------------------

type Pat = { name: string; members: Point[]; note: string };

function findPatterns(c: Chart): Pat[] {
  const pts = [...c.planets, ...(c.timeKnown ? [point('Asc', c.asc), point('MC', c.mc)] : [])];
  const is = (a: Point, b: Point, angle: number, orb = angle === 150 ? 3 : angle === 60 ? 5 : 7) => Math.abs(separation(a.lon, b.lon) - angle) <= orb;
  const out: Pat[] = [];
  const n = pts.length;
  const seen = new Set<string>();
  const add = (name: string, members: Point[], note: string) => {
    const key = name + members.map((m) => m.key).sort().join();
    if (!seen.has(key)) { seen.add(key); out.push({ name, members, note }); }
  };
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
    const [a, b, d] = [pts[i], pts[j], pts[k]];
    if (is(a, b, 120) && is(b, d, 120) && is(a, d, 120)) add('Grand Trine', [a, b, d], `A closed circuit of ease in ${elementOf(a.lon).toLowerCase()}. A real gift — and a comfort zone.`);
    for (const [x, y, z] of [[a, b, d], [a, d, b], [b, d, a]]) {
      if (is(x, y, 180) && is(x, z, 90) && is(y, z, 90)) add('T-Square', [x, y, z], `${z.name} is the pressure point (apex). Tension between ${x.name} and ${y.name} gets worked out through it.`);
      if (is(x, y, 60) && is(x, z, 150) && is(y, z, 150)) add('Yod', [x, y, z], `The “finger of fate” points to ${z.name}: a sense of special purpose that needs constant adjustment.`);
    }
  }
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) for (let l = k + 1; l < n; l++) {
    const q = [pts[i], pts[j], pts[k], pts[l]];
    const pairs = (angle: number) => q.flatMap((x, xi) => q.slice(xi + 1).filter((y) => is(x, y, angle)).map((y) => [x, y]));
    const opp = pairs(180), sq = pairs(90), tri = pairs(120), sex = pairs(60);
    if (opp.length === 2 && sq.length === 4) add('Grand Cross', q, 'Four-way tension. Enormous drive and resilience — you rarely get to coast.');
    if (opp.length === 2 && tri.length === 2 && sex.length === 2) add('Mystic Rectangle', q, 'Two oppositions softened by trines and sextiles: tension you can actually use.');
    if (tri.length === 3 && opp.length === 1 && sex.length === 2) add('Kite', q, 'A grand trine with a purpose: the opposition gives the easy talent somewhere to go.');
  }
  return out;
}

function pattern(name: string, about: string): ToolImpl {
  return {
    inputs: B,
    run(v) {
      const c = chartOf(v);
      const found = findPatterns(c).filter((p) => p.name === name);
      return {
        headline: found.length ? `You have ${found.length === 1 ? 'a' : found.length} ${name}${found.length > 1 ? 's' : ''}.` : `No ${name} in your chart.`,
        lead: about,
        blocks: [{
          kind: 'rows', title: found.length ? 'Found' : 'Nothing to show',
          rows: found.length
            ? found.map((p) => ({ label: p.members.map((m) => `${m.glyph} ${m.name}`).join(' · '), value: p.members.map((m) => formatLon(m.lon)).join(' · '), note: p.note }))
            : [{ label: 'That’s completely normal', value: '', note: 'Major patterns are relatively rare. Their absence just means your energy is distributed in other ways.' }],
        }],
        notes: ['Uses the ten planets plus Ascendant and Midheaven (when the time is known), with orbs of 7° (5° sextile, 3° quincunx).'],
      };
    },
  };
}

function stellium(v: Values): Result {
  const c = chartOf(v);
  const bySign = new Map<string, Point[]>();
  const byHouse = new Map<number, Point[]>();
  for (const p of c.planets) {
    bySign.set(signOf(p.lon), [...(bySign.get(signOf(p.lon)) ?? []), p]);
    if (c.timeKnown) { const h = houseOf(p.lon, c.cusps); byHouse.set(h, [...(byHouse.get(h) ?? []), p]); }
  }
  const rows: Row[] = [];
  for (const [s, ps] of bySign) if (ps.length >= 3) rows.push({ label: `${ps.length} planets in ${s}`, value: ps.map((p) => p.glyph).join(' '), note: `A concentrated dose of ${s}: ${SIGN[s as Sign].style}. Expect this sign to define you more than your Sun sign alone suggests.` });
  for (const [h, ps] of byHouse) if (ps.length >= 3) rows.push({ label: `${ps.length} planets in your ${ordinal(h)} house`, value: ps.map((p) => p.glyph).join(' '), note: `Much of your life energy pours into ${HOUSE[h - 1].area}.` });
  return {
    headline: rows.length ? `You have ${rows.length === 1 ? 'a stellium' : rows.length + ' stelliums'}.` : 'No stellium — your planets are spread out.',
    lead: 'A stellium is three or more planets gathered in one sign or house: a spotlight on that part of life.',
    blocks: [{ kind: 'rows', rows: rows.length ? rows : [{ label: 'Spread out', value: '', note: 'Your attention is shared across many areas of life rather than concentrated in one.' }] }],
  };
}

function chartShape(v: Values): Result {
  const c = chartOf(v);
  const lons = c.planets.map((p) => p.lon).sort((a, b) => a - b);
  const gaps = lons.map((x, i) => ({ start: x, size: norm(lons[(i + 1) % lons.length] - x) || 360 }));
  const sorted = [...gaps].sort((a, b) => b.size - a.size);
  const span = 360 - sorted[0].size;
  let shape = 'Splay';
  if (span <= 120) shape = 'Bundle';
  else if (span <= 180) shape = 'Bowl';
  else {
    // Bucket: one planet alone in an otherwise empty half.
    const bucket = c.planets.some((h) => {
      const rest = c.planets.filter((p) => p !== h).map((p) => p.lon).sort((a, b) => a - b);
      const maxGap = Math.max(...rest.map((x, i) => norm(rest[(i + 1) % rest.length] - x) || 360));
      return 360 - maxGap <= 180;
    });
    if (bucket) shape = 'Bucket';
    else if (span <= 240) shape = 'Locomotive';
    else if (sorted[0].size >= 60 && sorted[1].size >= 60) shape = 'Seesaw';
    else if (sorted[0].size < 60) shape = 'Splash';
  }
  const about: Record<string, string> = {
    Bundle: 'All planets within a third of the zodiac. Focused, specialised, intensely self-contained.',
    Bowl: 'Everything in one half. Self-contained and purposeful, with a sense of something missing that you reach for.',
    Bucket: 'A bowl with one planet on its own — the “handle”. That planet is your outlet and driving motivation.',
    Locomotive: 'Planets spread over two-thirds with one empty third. Driven, practical, self-propelling energy.',
    Seesaw: 'Two groups facing each other. You see both sides and live by balancing opposites.',
    Splash: 'Planets everywhere. Wide interests, versatile, a little scattered — curious about everything.',
    Splay: 'Irregular clusters. Individualistic and hard to pigeonhole.',
  };
  return { headline: `Your chart is a ${shape}.`, lead: about[shape], blocks: [wheelOf(c)], notes: ['Marc Edmund Jones’s chart shapes, from the ten planets. Borderline charts can read as more than one shape.'] };
}

// ---------------------------------------------------------------------------
// Dignity
// ---------------------------------------------------------------------------

export const EXALT: Record<string, { sign: Sign; degree: number }> = {
  Sun: { sign: 'Aries', degree: 19 }, Moon: { sign: 'Taurus', degree: 3 }, Mercury: { sign: 'Virgo', degree: 15 },
  Venus: { sign: 'Pisces', degree: 27 }, Mars: { sign: 'Capricorn', degree: 28 }, Jupiter: { sign: 'Cancer', degree: 15 },
  Saturn: { sign: 'Libra', degree: 21 },
};
const opposite = (s: Sign) => SIGNS[(SIGNS.indexOf(s) + 6) % 12];
const TRIPLICITY: Record<string, [string, string, string]> = {
  Fire: ['Sun', 'Jupiter', 'Saturn'], Earth: ['Venus', 'Moon', 'Mars'], Air: ['Saturn', 'Mercury', 'Jupiter'], Water: ['Venus', 'Mars', 'Moon'],
};
const TERMS: [string, number][][] = [
  [['Jupiter', 6], ['Venus', 12], ['Mercury', 20], ['Mars', 25], ['Saturn', 30]],
  [['Venus', 8], ['Mercury', 14], ['Jupiter', 22], ['Saturn', 27], ['Mars', 30]],
  [['Mercury', 6], ['Jupiter', 12], ['Venus', 17], ['Mars', 24], ['Saturn', 30]],
  [['Mars', 7], ['Venus', 13], ['Mercury', 19], ['Jupiter', 26], ['Saturn', 30]],
  [['Jupiter', 6], ['Venus', 11], ['Saturn', 18], ['Mercury', 24], ['Mars', 30]],
  [['Mercury', 7], ['Venus', 17], ['Jupiter', 21], ['Mars', 28], ['Saturn', 30]],
  [['Saturn', 6], ['Mercury', 14], ['Jupiter', 21], ['Venus', 28], ['Mars', 30]],
  [['Mars', 7], ['Venus', 11], ['Mercury', 19], ['Jupiter', 24], ['Saturn', 30]],
  [['Jupiter', 12], ['Venus', 17], ['Mercury', 21], ['Saturn', 26], ['Mars', 30]],
  [['Mercury', 7], ['Jupiter', 14], ['Venus', 22], ['Saturn', 26], ['Mars', 30]],
  [['Mercury', 7], ['Venus', 13], ['Jupiter', 20], ['Mars', 25], ['Saturn', 30]],
  [['Venus', 12], ['Jupiter', 16], ['Mercury', 19], ['Mars', 28], ['Saturn', 30]],
];
const CHALDEAN = ['Mars', 'Sun', 'Venus', 'Mercury', 'Moon', 'Saturn', 'Jupiter'];
export const termRuler = (lon: number) => TERMS[signIndex(lon)].find(([, end]) => degreeInSign(lon) < end)![0];
export const faceRuler = (lon: number) => CHALDEAN[(signIndex(lon) * 3 + Math.floor(degreeInSign(lon) / 10)) % 7];

export function dignitiesOf(key: string, lon: number, isDay: boolean) {
  const sign = signOf(lon);
  const out: string[] = [];
  let score = 0;
  const r = RULERS[sign];
  if (r.traditional === key || r.modern === key) { out.push('Domicile (+5)'); score += 5; }
  if (EXALT[key]?.sign === sign) { out.push('Exaltation (+4)'); score += 4; }
  const tri = TRIPLICITY[elementOf(lon)];
  if ((isDay ? tri[0] : tri[1]) === key) { out.push('Triplicity (+3)'); score += 3; }
  if (termRuler(lon) === key) { out.push('Term (+2)'); score += 2; }
  if (faceRuler(lon) === key) { out.push('Face (+1)'); score += 1; }
  const opp = RULERS[opposite(sign)];
  if (opp.traditional === key || opp.modern === key) { out.push('Detriment (−5)'); score -= 5; }
  if (EXALT[key] && opposite(EXALT[key].sign) === sign) { out.push('Fall (−4)'); score -= 4; }
  if (score === 0 && !out.length && PLANETS.slice(0, 7).includes(key as Planet)) out.push('Peregrine (no dignity)');
  return { out, score };
}

function essential(v: Values): Result {
  const c = chartOf(v);
  const rows = c.planets.slice(0, 7).map((p) => {
    const d = dignitiesOf(p.key, p.lon, c.isDay);
    return {
      glyph: p.glyph, label: `${p.key} in ${signOf(p.lon)}`, value: `${d.score > 0 ? '+' : ''}${d.score}`,
      note: d.out.join(', ') + `. Term of ${termRuler(p.lon)}, face of ${faceRuler(p.lon)}.`,
      tone: (d.score > 0 ? 'easy' : d.score < 0 ? 'hard' : 'neutral') as Row['tone'],
    };
  });
  const best = rows.reduce((a, b) => (Number(b.value) > Number(a.value) ? b : a));
  return {
    headline: `${best.label} is your best-resourced planet.`,
    lead: 'Essential dignity is how “at home” a planet is in its sign — how freely it can do its job.',
    blocks: [{ kind: 'rows', title: 'Traditional dignities', rows }],
    notes: [`${c.isDay ? 'Day' : 'Night'} chart. Dorothean triplicities, Egyptian terms, Chaldean faces. Lilly’s point scores.`],
  };
}

const MEAN_SPEED: Record<string, number> = { Sun: 0.9856, Moon: 13.176, Mercury: 1.383, Venus: 1.2, Mars: 0.524, Jupiter: 0.083, Saturn: 0.033 };
const JOY: Record<string, number> = { Mercury: 1, Moon: 3, Venus: 5, Mars: 6, Sun: 9, Jupiter: 11, Saturn: 12 };

function accidental(v: Values): Result {
  const c = chartOf(v);
  if (!c.timeKnown) throw Error('Accidental dignity depends on houses, which need a birth time.');
  const sun = c.planets[0];
  const rows = c.planets.slice(0, 7).map((p) => {
    const notes: string[] = [];
    const h = houseOf(p.lon, c.cusps);
    notes.push([1, 4, 7, 10].includes(h) ? `Angular (${ordinal(h)}) — strong and visible` : [2, 5, 8, 11].includes(h) ? `Succedent (${ordinal(h)}) — steady` : `Cadent (${ordinal(h)}) — behind the scenes`);
    if (JOY[p.key] === h) notes.push(`in its joy (the ${ordinal(h)} house)`);
    if ((p.speed ?? 0) < 0) notes.push('retrograde');
    else if (p.key !== 'Sun' && Math.abs(p.speed ?? 0) > MEAN_SPEED[p.key]) notes.push('fast');
    else if (p.key !== 'Sun') notes.push('slow');
    if (p.key !== 'Sun') {
      const d = separation(p.lon, sun.lon);
      if (d < 17 / 60) notes.push('cazimi — in the heart of the Sun, greatly empowered');
      else if (d < 8.5) notes.push('combust — overwhelmed by the Sun');
      else if (d < 17) notes.push('under the Sun’s beams');
      if (!['Moon'].includes(p.key)) notes.push(signedDiff(p.lon, sun.lon) < 0 ? 'oriental (rises before the Sun)' : 'occidental (sets after the Sun)');
    }
    return { glyph: p.glyph, label: p.key, value: formatLon(p.lon) + retro(p), note: capitalise(notes.join('; ')) + '.' };
  });
  return { headline: 'How your planets are placed to act.', lead: 'Accidental dignity is about circumstance — visibility, speed and the Sun’s glare — rather than sign.', blocks: [{ kind: 'rows', rows }] };
}

function dispositors(v: Values): Result {
  const c = chartOf(v);
  const ruler = (k: string) => RULERS[signOf(c.planets.find((p) => p.key === k)!.lon)].modern;
  const rows = c.planets.map((p) => {
    const chain = [p.key];
    while (true) {
      const next = ruler(chain[chain.length - 1]);
      if (chain.includes(next)) { chain.push(next); break; }
      chain.push(next);
    }
    return { glyph: p.glyph, label: p.key, value: chain.slice(1).join(' → '), last: chain[chain.length - 1] };
  });
  const self = c.planets.filter((p) => ruler(p.key) === p.key);
  const finals = new Set(rows.map((r) => r.last));
  const final = self.length === 1 && finals.size === 1 ? self[0].key : null;
  return {
    headline: final ? `${final} is your final dispositor.` : 'No single final dispositor.',
    lead: final
      ? `Every planet’s chain of rulership ends at ${final}. It’s the quiet boss of your chart: ${PLANET[final].theme}.`
      : 'Your chains of rulership end in more than one place (or in loops of mutual reception) — power is shared.',
    blocks: [{ kind: 'rows', title: 'Chains of rulership (modern rulers)', rows: rows.map(({ last: _l, ...r }) => r) }],
  };
}

function receptions(v: Values): Result {
  const c = chartOf(v);
  const rows: Row[] = [];
  const pl = c.planets;
  for (let i = 0; i < pl.length; i++) for (let j = i + 1; j < pl.length; j++) {
    const a = pl[i], b = pl[j];
    const ra = RULERS[signOf(a.lon)], rb = RULERS[signOf(b.lon)];
    const rulesA = (k: string) => ra.traditional === k || ra.modern === k;
    const rulesB = (k: string) => rb.traditional === k || rb.modern === k;
    if (rulesA(b.key) && rulesB(a.key)) rows.push({ label: `${a.key} ⇄ ${b.key}`, value: 'by sign', note: `${a.key} in ${signOf(a.lon)} and ${b.key} in ${signOf(b.lon)} are guests in each other’s homes. They can swap roles and help each other out.` });
    if (EXALT[b.key]?.sign === signOf(a.lon) && EXALT[a.key]?.sign === signOf(b.lon)) rows.push({ label: `${a.key} ⇄ ${b.key}`, value: 'by exaltation', note: 'Each is honoured in the other’s sign.' });
  }
  return {
    headline: rows.length ? `You have ${rows.length} mutual reception${rows.length > 1 ? 's' : ''}.` : 'No mutual receptions.',
    lead: 'Mutual reception: two planets in each other’s signs. A cooperative partnership inside your chart.',
    blocks: [{ kind: 'rows', rows: rows.length ? rows : [{ label: 'None', value: '', note: 'Each planet stands on its own here. Not good or bad — just fewer hidden alliances.' }] }],
  };
}

function sect(v: Values): Result {
  const c = chartOf(v);
  if (!c.timeKnown) throw Error('Sect depends on whether the Sun was above the horizon — which needs a birth time.');
  const day = c.isDay;
  const merc = c.planets[2], sun = c.planets[0];
  return {
    headline: `You have a ${day ? 'day' : 'night'} chart.`,
    lead: day
      ? 'The Sun was above the horizon. Day charts tend to be outward, visible and goal-directed.'
      : 'The Sun was below the horizon. Night charts tend to be inward, intuitive and private.',
    blocks: [{
      kind: 'rows', title: 'Your sect team',
      rows: [
        { label: 'Sect light', value: day ? '☉ Sun' : '☽ Moon', note: 'Your guiding light — the luminary that leads.' },
        { label: 'Benefic of sect', value: day ? '♃ Jupiter' : '♀ Venus', note: 'Your most reliable source of good fortune.' },
        { label: 'Benefic out of sect', value: day ? '♀ Venus' : '♃ Jupiter', note: 'Still kind, but less consistent.' },
        { label: 'Malefic of sect', value: day ? '♄ Saturn' : '♂ Mars', note: 'Challenges that are manageable and even productive.' },
        { label: 'Malefic out of sect', value: day ? '♂ Mars' : '♄ Saturn', note: 'Where life tends to feel hardest. Worth extra care.' },
        { label: 'Mercury', value: signedDiff(merc.lon, sun.lon) < 0 ? 'Morning star (diurnal)' : 'Evening star (nocturnal)', note: 'Mercury takes the sect of whichever side of the Sun it rises on.' },
      ],
    }],
  };
}

function criticalDegrees(anaretic: boolean): ToolImpl {
  const CRIT: Record<string, number[]> = { Cardinal: [0, 13, 26], Fixed: [8, 9, 21, 22], Mutable: [4, 17] };
  return {
    inputs: B,
    run(v) {
      const c = chartOf(v);
      const pts = [...natalPoints(c)];
      const hits = pts.filter((p) => {
        const d = Math.floor(degreeInSign(p.lon));
        return anaretic ? d === 29 : d === 29 || CRIT[modalityOf(p.lon)].includes(d);
      });
      return {
        headline: hits.length ? `${list(hits.map((p) => p.name))} ${hits.length > 1 ? 'are' : 'is'} on ${anaretic ? 'the anaretic degree' : 'a critical degree'}.` : `Nothing on ${anaretic ? 'the 29th degree' : 'a critical degree'}.`,
        lead: anaretic
          ? 'The 29th degree of a sign is the very last — urgency, mastery and a feeling of “now or never”.'
          : 'Critical degrees are traditionally sensitive points (0°, 13°, 26° cardinal; 8–9°, 21–22° fixed; 4°, 17° mutable; and 29° anywhere). Planets here tend to stand out.',
        blocks: [{ kind: 'rows', rows: hits.length ? hits.map((p) => ({ glyph: p.glyph, label: p.name, value: formatLon(p.lon), note: Math.floor(degreeInSign(p.lon)) === 29 ? `Last degree of ${signOf(p.lon)}: you know this sign’s lessons deeply — sometimes impatiently.` : 'Emphasised: this planet tends to stand out in your story.' })) : [{ label: 'Clear', value: '', note: 'None of your main points fall on these degrees.' }] }],
      };
    },
  };
}

function systemsCompare(v: Values): Result {
  const c = chartOf(v);
  if (!c.timeKnown) throw Error('House systems only differ when we know your birth time.');
  const lat = c.birth.place!.lat;
  const systems = HOUSE_SYSTEMS.map((s) => {
    try { return { s, cusps: houseCusps(s.id, c.ramc, c.eps, lat) }; } catch { return { s, cusps: null }; }
  });
  const rows: Row[] = c.planets.map((p) => ({
    glyph: p.glyph, label: p.key,
    value: systems.map(({ s, cusps }) => `${s.name}: ${cusps ? ordinal(houseOf(p.lon, cusps)) : '—'}`).join(' · '),
  }));
  const moved = c.planets.filter((p) => new Set(systems.filter((x) => x.cusps).map((x) => houseOf(p.lon, x.cusps!))).size > 1);
  return {
    headline: moved.length ? `${list(moved.map((p) => p.key))} change house depending on the system.` : 'Every planet keeps its house in every system. Lucky you.',
    lead: 'There’s no single “correct” house system. If a planet shifts, read both houses as relevant — the boundary is soft.',
    blocks: [
      { kind: 'rows', title: 'Planets by system', rows },
      ...systems.map(({ s, cusps }) => ({ kind: 'rows' as const, title: s.name, intro: s.note, rows: cusps ? cusps.map((x, i) => ({ label: `${ordinal(i + 1)} house`, value: formatLon(x) })) : [{ label: 'Not available at this latitude', value: '' }] })),
    ],
  };
}

export function ayanamsa(t: Date) {
  // Lahiri (Chitrapaksha), linear approximation: 23°51′ at J2000, ~50.29″ a year.
  const years = (+t - Date.UTC(2000, 0, 1, 12)) / (365.25 * 86400000);
  return 23.853 + years * 0.0139686;
}

function sidereal(v: Values): Result {
  const c = chartOf(v);
  const ay = ayanamsa(c.when);
  const pts = natalPoints(c);
  return {
    headline: `In the sidereal zodiac you’re a ${signOf(c.planets[0].lon - ay)} Sun.`,
    lead: `The tropical zodiac is tied to the seasons; the sidereal zodiac (used in Vedic astrology) is tied to the stars. Right now they’re about ${Math.round(ay)}° apart, so most placements shift back one sign.`,
    blocks: [{
      kind: 'rows', title: 'Tropical → Sidereal (Lahiri)',
      rows: pts.map((p) => ({ glyph: p.glyph, label: p.name, value: `${formatLon(p.lon)} → ${formatLon(p.lon - ay)}`, note: signOf(p.lon) === signOf(p.lon - ay) ? 'Same sign in both.' : undefined })),
    }],
    notes: [`Ayanamsa ${ay.toFixed(2)}° (Lahiri, linear approximation, accurate to a few arcminutes).`],
  };
}

function decans(v: Values): Result {
  const c = chartOf(v);
  return {
    headline: 'Each sign has three faces.',
    lead: 'Signs split into three 10° decans. Each adds a sub-flavour from another sign of the same element.',
    blocks: [{
      kind: 'rows',
      rows: natalPoints(c).map((p) => {
        const d = Math.floor(degreeInSign(p.lon) / 10);
        const sub = SIGNS[(signIndex(p.lon) + d * 4) % 12];
        return { glyph: p.glyph, label: p.name, value: `${ordinal(d + 1)} decan of ${signOf(p.lon)}`, note: `${signOf(p.lon)} with a touch of ${sub} (${SIGN[sub].style}). Chaldean face: ${faceRuler(p.lon)}.` };
      }),
    }],
  };
}

// ---------------------------------------------------------------------------

const planetTools = Object.fromEntries(PLANETS.map((p) => [`${p.toLowerCase()}-sign`, planetSign(p)]));

export const foundations: Record<string, ToolImpl> = {
  'natal-birth-chart': { inputs: B, run: natal },
  'big-three': { inputs: B, run: bigThree },
  ascendant: anglePage('Asc'),
  midheaven: anglePage('MC'),
  'imum-coeli': anglePage('IC'),
  descendant: anglePage('Dsc'),
  ...planetTools,
  'chart-ruler': { inputs: B, run: chartRuler },
  'dominant-planet': { inputs: B, run: dominantPlanet },
  'dominant-sign': { inputs: B, run: dominantSign },
  'dominant-house': { inputs: B, run: dominantHouse },
  'element-balance': balance('element'),
  'modality-balance': balance('modality'),
  'polarity-balance': balance('polarity'),
  'planetary-positions': { inputs: B, run: positionsTable },
  'house-cusps': { inputs: B, run: cuspsTable },
  'natal-aspects': { inputs: B, run: natalAspects },
  'aspect-grid': { inputs: B, run: aspectGrid },
  'grand-trine': pattern('Grand Trine', 'Three planets in a triangle of trines, all in one element: easy, flowing talent.'),
  't-square': pattern('T-Square', 'Two planets in opposition, both squared by a third: tension that becomes drive.'),
  'grand-cross': pattern('Grand Cross', 'Four planets in a square of squares and oppositions: powerful, demanding, resilient.'),
  yod: pattern('Yod', 'Two planets in sextile, both quincunx a third: a “finger” pointing at a special mission.'),
  'kite-pattern': pattern('Kite', 'A grand trine plus a fourth planet opposing one corner: talent with direction.'),
  'mystic-rectangle': pattern('Mystic Rectangle', 'Two oppositions linked by trines and sextiles: practical mysticism.'),
  'stellium-detector': { inputs: B, run: stellium },
  'chart-shape': { inputs: B, run: chartShape },
  decans: { inputs: B, run: decans },
  'essential-dignities': { inputs: B, run: essential },
  'accidental-dignities': { inputs: B, run: accidental },
  'dispositor-tree': { inputs: B, run: dispositors },
  'mutual-reception': { inputs: B, run: receptions },
  'planetary-sect': { inputs: B, run: sect },
  'critical-degrees': criticalDegrees(false),
  'anaretic-degrees': criticalDegrees(true),
  'house-system-comparison': { inputs: B, run: systemsCompare },
  'tropical-vs-sidereal-chart': { inputs: B, run: sidereal },
};

export { MAJOR };
