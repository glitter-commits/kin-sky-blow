import {
  aspectsAcross, formatLon, houseOf, meanLilith, meanNode, norm, point, prenatalSyzygy, separation, signedDiff,
  signOf, trueLilith, trueNode, type Chart, type Point,
} from '../astro';
import { capitalise, HOUSE, ordinal, PLANET, SIGN } from '../meaning';
import { SMALL_BODIES, smallBodyLon, smallBodySpeed, type SmallBodyId } from '../smallbodies';
import { ageAt, formatDate } from '../time';
import { crossings, DAY } from '../astro';
import { chartOf, natalPoints, timeWarning } from './helpers';
import type { Result, Row, ToolImpl, Values } from './types';

const B: ToolImpl['inputs'] = ['birth'];

export function pointPage(key: string, lonOf: (c: Chart) => number, about: string, extra?: (c: Chart, lon: number) => string[], needsTime = false): ToolImpl {
  return {
    inputs: B,
    run(v) {
      const c = chartOf(v);
      if (needsTime && !c.timeKnown) throw Error('This point depends on the exact birth time and place.');
      const lon = lonOf(c);
      const sign = signOf(lon);
      const house = c.timeKnown ? houseOf(lon, c.cusps) : null;
      const hits = aspectsAcross([point(key, lon)], natalPoints(c).filter((p) => p.key !== key), { maxOrb: 3 }).filter((x) => x.type.angle === 0 || x.type.angle === 180);
      return {
        headline: `Your ${point(key, lon).name} is at ${formatLon(lon)}.`,
        lead: about,
        blocks: [
          {
            kind: 'text', title: `In ${sign}${house ? `, ${ordinal(house)} house` : ''}`,
            body: [
              `${capitalise(PLANET[key]?.theme ?? 'This point')} — expressed in a ${SIGN[sign].style} way.`,
              house ? `It plays out around ${HOUSE[house - 1].area}.` : '',
              ...(extra?.(c, lon) ?? []),
            ].filter(Boolean),
          },
          { kind: 'rows', title: 'Close contacts (3°)', rows: hits.length ? hits.map((x) => ({ glyph: x.type.symbol, label: `${x.type.name} ${x.b.name}`, value: `${x.orb.toFixed(1)}°`, tone: x.type.nature })) : [{ label: 'None', value: '' }] },
        ],
        notes: timeWarning(c),
      };
    },
  };
}

const nodeExtra = (c: Chart, lon: number) => [`The South Node opposite, in ${signOf(lon + 180)}, shows what comes naturally — ${SIGN[signOf(lon + 180)].style} — and the habit to grow beyond.`];

function nodesCompare(v: Values): Result {
  const c = chartOf(v);
  const mean = meanNode(c.when), tru = trueNode(c.when);
  return {
    headline: `Mean ${formatLon(mean)} · True ${formatLon(tru)}.`,
    lead: 'The mean node is a smoothed average; the true node wobbles back and forth around it. They are never more than about 1¾° apart.',
    blocks: [{ kind: 'rows', rows: [
      { label: 'Mean North Node', value: formatLon(mean) },
      { label: 'True North Node', value: formatLon(tru) },
      { label: 'Difference', value: `${Math.abs(signedDiff(tru, mean)).toFixed(2)}°`, note: signOf(mean) !== signOf(tru) ? 'They fall in different signs — read both.' : 'Same sign either way.' },
    ] }],
  };
}

// Bright fixed stars: tropical longitude at J2000, precessing ~50.29″ a year.
const STARS: [string, number, string][] = [
  ['Algol', 56.17, 'intensity, losing your head — or keeping it'],
  ['Alcyone (Pleiades)', 60.0, 'vision, sorrow, seeing clearly'],
  ['Aldebaran', 69.79, 'integrity, success through honesty (royal star, watcher of the east)'],
  ['Rigel', 76.83, 'teaching, technical skill, ambition'],
  ['Capella', 81.85, 'curiosity, independence, love of learning'],
  ['Betelgeuse', 88.75, 'success, honours, lasting fame'],
  ['Polaris', 88.57, 'direction, guidance'],
  ['Sirius', 104.08, 'brilliance, devotion, fame that burns bright'],
  ['Canopus', 104.97, 'voyages, navigation, guidance'],
  ['Castor', 110.24, 'writing, intellect, sudden reversals'],
  ['Pollux', 113.22, 'courage, sharp words, boldness'],
  ['Procyon', 115.78, 'quick rise, quick fall — act fast'],
  ['Regulus', 149.83, 'leadership, nobility, avoiding revenge (royal star, watcher of the north)'],
  ['Denebola', 171.62, 'unconventional ideas, going against the grain'],
  ['Spica', 203.84, 'gifts, talent, protection'],
  ['Arcturus', 204.23, 'pathfinding, prosperity through a new way'],
  ['Alphecca', 222.3, 'a gift for art and love'],
  ['Zuben Elgenubi', 225.08, 'social reform, justice'],
  ['Antares', 249.77, 'obsession, courage, intensity (royal star, watcher of the west)'],
  ['Galactic Centre', 266.85, 'big-picture perspective, messages from beyond'],
  ['Vega', 285.32, 'charisma, art, music'],
  ['Altair', 301.78, 'boldness, ambition'],
  ['Deneb Algedi', 323.55, 'law, justice, sorrow and joy'],
  ['Fomalhaut', 333.87, 'idealism, dreams, spiritual quest (royal star, watcher of the south)'],
  ['Deneb Adige', 335.33, 'intellect, a quick mind'],
  ['Achernar', 345.32, 'success in public office, faith'],
  ['Markab', 353.48, 'honour and danger in equal measure'],
  ['Scheat', 359.37, 'independent thinking, misfortune if ignored'],
];
const starLon = (j2000: number, t: Date) => norm(j2000 + ((+t - Date.UTC(2000, 0, 1, 12)) / (365.25 * 86400000)) * (50.29 / 3600));

function stars(only?: string[]): ToolImpl {
  return {
    inputs: B,
    run(v) {
      const c = chartOf(v);
      const pts = natalPoints(c);
      const list = STARS.filter(([n]) => !only || only.includes(n));
      const rows: Row[] = [];
      for (const [name, j, meaning] of list) {
        const lon = starLon(j, c.when);
        for (const p of pts) {
          const d = separation(lon, p.lon);
          if (d <= (only ? 2 : 1.5)) rows.push({ label: `${p.glyph} ${p.name} on ${name}`, value: `${d.toFixed(2)}°`, note: `${capitalise(meaning)}.` });
        }
      }
      return {
        headline: rows.length ? `${rows.length} star contact${rows.length > 1 ? 's' : ''}.` : 'No close star contacts.',
        lead: only
          ? 'The four Royal Stars of Persia guarded the sky’s four quarters. A planet on one promises distinction — on condition of living up to the star’s demand.'
          : 'Fixed stars add colour to the planets they sit on. Only conjunctions within 1.5° are counted.',
        blocks: [
          { kind: 'rows', title: 'Contacts', rows: rows.length ? rows : [{ label: 'None', value: '', note: 'That’s normal — close star conjunctions are fairly rare.' }] },
          { kind: 'rows', title: 'Star positions at your birth', rows: list.map(([n, j]) => ({ label: n, value: formatLon(starLon(j, c.when)) })) },
        ],
        notes: ['Ecliptic longitudes, precessed from J2000. Latitude is ignored, as is traditional.'],
      };
    },
  };
}

function galactic(v: Values): Result {
  const c = chartOf(v);
  const gc = starLon(266.85, c.when);
  const hits = natalPoints(c).map((p) => ({ p, d: separation(gc, p.lon) })).filter((x) => x.d <= 3 || Math.abs(x.d - 180) <= 3);
  return {
    headline: `The Galactic Centre was at ${formatLon(gc)} when you were born.`,
    lead: 'The heart of the Milky Way, in late Sagittarius. Planets close to it are said to carry a bigger-than-personal message.',
    blocks: [{ kind: 'rows', rows: hits.length ? hits.map((x) => ({ glyph: x.p.glyph, label: `${x.p.name} ${x.d <= 3 ? 'conjunct' : 'opposite'}`, value: `${(x.d <= 3 ? x.d : Math.abs(x.d - 180)).toFixed(1)}°`, note: `Your ${PLANET[x.p.key]?.short ?? x.p.name} is tuned to a wider frequency.` })) : [{ label: 'No contacts within 3°', value: '' }] }],
  };
}

function syzygy(v: Values): Result {
  const c = chartOf(v);
  const s = prenatalSyzygy(c.when);
  const house = c.timeKnown ? houseOf(s.lon, c.cusps) : null;
  return {
    headline: `You were born after a ${s.kind} in ${signOf(s.lon)}.`,
    lead: 'The prenatal syzygy is the last new or full moon before your birth. Traditional astrologers read it as a hidden key to the whole chart.',
    blocks: [{ kind: 'rows', rows: [
      { label: s.kind, value: `${formatLon(s.lon)} · ${formatDate(s.when)}` },
      ...(house ? [{ label: 'Falls in your', value: `${ordinal(house)} house`, note: `${capitalise(HOUSE[house - 1].area)}.` }] : []),
      { label: 'Meaning', value: '', note: s.kind === 'New Moon' ? 'A New Moon before birth: an instinctive, forward-looking temperament.' : 'A Full Moon before birth: a reflective, relationship-oriented temperament, aware of both sides.' },
    ] }],
  };
}

// ---------------------------------------------------------------------------
// Asteroids, centaurs and dwarf planets

const SMALL_BODY_NOTE = 'Position integrated from JPL Horizons data (available for 1900–2100).';

const ABOUT: Record<string, string> = {
  chiron: 'Chiron is a centaur — a small icy body orbiting between Saturn and Uranus. Named after the healer who could not heal himself, it marks where you carry a tender spot, and where you become wise for others.',
  ceres: 'Ceres is the largest body in the asteroid belt, now counted as a dwarf planet. Named after the goddess of the harvest and of a mother’s grief, it shows how you give and receive care.',
  pallas: 'Pallas, the second asteroid found, is named after the goddess of wisdom and strategy. It shows how your mind sees patterns and finds clever answers.',
  juno: 'Juno, named after the queen of the gods and goddess of marriage, shows what you need for a commitment to feel fair and lasting.',
  vesta: 'Vesta, the brightest asteroid, is named after the keeper of the sacred hearth. It shows what you devote yourself to, and what you protect.',
  psyche: 'Psyche, a metal-rich asteroid, is named after the mortal who became the bride of Eros. It speaks of sensitivity, soul and the longing to be truly known.',
  eros: 'Eros is a near-Earth asteroid named after the god of desire. It shows what stirs your passion and makes you feel vividly alive.',
  lilith1181: 'Asteroid 1181 Lilith is a real body in the asteroid belt — not the same as Black Moon Lilith, which is a point in the Moon’s orbit. It speaks of refusing to be silenced.',
  amor: 'Amor is a near-Earth asteroid named after the Roman Cupid. Astrologers read it as warm, unconditional, friendly love.',
  aphrodite: 'Aphrodite is a main-belt asteroid named after the goddess of beauty. It colours what you find attractive and how you draw others in.',
  karma: 'Asteroid 3811 Karma was named for the idea of cause and effect. It points to patterns that repeat until you notice them.',
  pholus: 'Pholus is a centaur on a long orbit beyond Saturn. In myth, he opened the wine jar that set off a chain of events: small causes, big effects.',
  nessus: 'Nessus is a centaur whose myth is about harm and its consequences. Astrologers link it to cycles of abuse or misuse of power, and to saying “this stops with me”.',
  eris: 'Eris is a dwarf planet beyond Pluto, as massive as Pluto itself. Named after the goddess of discord, it speaks of fighting for what is overlooked.',
  sedna: 'Sedna is a distant dwarf-planet candidate that takes over 11,000 years to orbit the Sun. Named after the Inuit sea goddess, it speaks of deep, slow, ancestral themes.',
  haumea: 'Haumea is a fast-spinning dwarf planet named after the Hawaiian goddess of fertility and childbirth. It speaks of rebirth and starting again.',
  makemake: 'Makemake is a dwarf planet named after the Rapa Nui creator god. It speaks of resourcefulness and connection to the natural world.',
};

function smallBodyTool(id: SmallBodyId, key: string): ToolImpl {
  const page = pointPage(key, (c) => smallBodyLon(id, c.when), ABOUT[id], (c) =>
    smallBodySpeed(id, c.when) < 0 ? ['It was retrograde when you were born: its themes tend to turn inward first, and develop on your own terms.'] : []);
  return {
    inputs: page.inputs,
    run(v) {
      const r = page.run(v);
      return { ...r, notes: [...(r.notes ?? []), SMALL_BODY_NOTE] };
    },
  };
}

const YEAR = 365.2422 * DAY;
const SCAN_END = Date.parse('2100-12-31T00:00:00Z');

function chironReturn(v: Values): Result {
  const c = chartOf(v);
  const natal = smallBodyLon('chiron', c.when);
  const start = +c.when + 40 * YEAR;
  const wanted = +c.when + 60 * YEAR;
  const end = Math.min(wanted, SCAN_END);
  const notes = [SMALL_BODY_NOTE];
  if (wanted > SCAN_END) notes.push('The search stops at the end of 2100, the limit of the asteroid data.');
  const hits = start < end ? crossings((t) => smallBodyLon('chiron', new Date(t)), natal, start, end, 5) : [];
  const groups: Date[][] = [];
  for (const h of hits) {
    const g = groups[groups.length - 1];
    if (g && +h - +g[g.length - 1] < 400 * DAY) g.push(h); else groups.push([h]);
  }
  if (!groups.length) {
    return {
      headline: 'Your Chiron return falls outside the dates we can calculate.',
      lead: 'Chiron comes back to its birth position roughly 50 years later. For your birth date, that lands after 2100.',
      blocks: [{ kind: 'rows', rows: [{ label: 'Natal Chiron', value: formatLon(natal) }] }],
      notes,
    };
  }
  const first = groups[0];
  const now = Date.now();
  return {
    headline: `Your Chiron return comes at age ${ageAt(c.when, first[0])}, around ${formatDate(first[0])}.`,
    lead: `Chiron takes about 50 years to circle the Sun, so it comes back to where it was when you were born (${formatLon(natal)}) once in a lifetime, around 49–51. It’s often a time to make peace with an old hurt and to notice how much you’ve learned from it — and how you now help others with the same thing.`,
    blocks: [{
      kind: 'rows', title: 'Exact passes',
      rows: first.map((d, i) => ({
        label: `${ordinal(i + 1)} pass · age ${ageAt(c.when, d)}`, value: formatDate(d),
        note: first.length > 1 && i === 0 ? 'Chiron loops back and forth over the spot while retrograde, so the return unfolds over about a year.' : undefined,
        tone: +d < now ? 'minor' : 'neutral',
      })),
    }],
    notes,
  };
}

export const smallBodyTools: Record<string, ToolImpl> = {
  ...Object.fromEntries(SMALL_BODIES.map((b) => [b.slug, smallBodyTool(b.id, b.key)])),
  'chiron-return': { inputs: B, run: chironReturn },
};

export const points: Record<string, ToolImpl> = {
  ...smallBodyTools,
  'mean-black-moon-lilith': pointPage('Lilith', (c) => meanLilith(c.when), 'Black Moon Lilith is the Moon’s furthest point from Earth (the mean apogee): the part of you that refuses to be tamed or made small.'),
  'true-black-moon-lilith': pointPage('TrueLilith', (c) => trueLilith(c.when), 'True (osculating) Lilith follows the Moon’s actual orbit and can sit up to ~30° from the mean. Some astrologers prefer it; many find it erratic.'),
  'north-node': pointPage('NorthNode', (c) => meanNode(c.when), 'The North Node is where the Moon’s path crosses the Sun’s going north: your direction of growth.', nodeExtra),
  'south-node': pointPage('SouthNode', (c) => norm(meanNode(c.when) + 180), 'The South Node is your comfort zone: inherited gifts and habits. Use them — but don’t hide in them.'),
  'true-vs-mean-nodes': { inputs: B, run: nodesCompare },
  vertex: pointPage('Vertex', (c) => c.vertex, 'The Vertex is where the ecliptic meets the prime vertical in the west. It’s linked with fated encounters and turning points that seem to happen to you.', undefined, true),
  'anti-vertex': pointPage('AntiVertex', (c) => norm(c.vertex + 180), 'The Anti-Vertex, opposite the Vertex, shows how you meet those fated moments.', undefined, true),
  'east-point': pointPage('EastPoint', (c) => c.eastPoint, 'The East Point (equatorial ascendant) is a second rising sign — how you come across before you think about it.', undefined, true),
  'fixed-star-conjunctions': stars(),
  'royal-fixed-stars': stars(['Aldebaran', 'Regulus', 'Antares', 'Fomalhaut']),
  'galactic-centre': { inputs: B, run: galactic },
  'prenatal-syzygy': { inputs: B, run: syzygy },
};

export type { Point };
