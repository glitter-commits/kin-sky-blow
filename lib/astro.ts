/**
 * Core astronomy for Written in the Stars.
 *
 * Everything here is plain geometry on top of astronomy-engine. Positions are
 * geocentric, apparent, on the true ecliptic of date (the tropical zodiac).
 */
import * as A from 'astronomy-engine';
import { localToUtc } from './time';

export const RAD = Math.PI / 180;
export const DEG = 180 / Math.PI;
export const DAY = 86_400_000;

export const norm = (x: number) => ((x % 360) + 360) % 360;
/** Shortest angular distance between two longitudes, 0–180. */
export const separation = (a: number, b: number) => Math.abs(norm(a - b + 180) - 180);
/** Signed difference a − b in the range −180…180. */
export const signedDiff = (a: number, b: number) => norm(a - b + 180) - 180;

// ---------------------------------------------------------------------------
// Signs
// ---------------------------------------------------------------------------

export const SIGNS = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces',
] as const;
export type Sign = (typeof SIGNS)[number];
export const SIGN_GLYPHS = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'];
export const ELEMENTS = ['Fire', 'Earth', 'Air', 'Water'] as const;
export const MODALITIES = ['Cardinal', 'Fixed', 'Mutable'] as const;

export const signIndex = (lon: number) => Math.floor(norm(lon) / 30);
export const signOf = (lon: number): Sign => SIGNS[signIndex(lon)];
export const elementOf = (lon: number) => ELEMENTS[signIndex(lon) % 4];
export const modalityOf = (lon: number) => MODALITIES[signIndex(lon) % 3];
export const polarityOf = (lon: number) => (signIndex(lon) % 2 === 0 ? 'Yang' : 'Yin');
export const degreeInSign = (lon: number) => norm(lon) % 30;

/** "14°07′ Scorpio" */
export function formatLon(lon: number, withGlyph = false) {
  const d = degreeInSign(lon);
  let deg = Math.floor(d);
  let min = Math.round((d - deg) * 60);
  if (min === 60) { deg += 1; min = 0; }
  const idx = signIndex(lon) + (deg === 30 ? 1 : 0);
  if (deg === 30) deg = 0;
  const sign = SIGNS[idx % 12];
  return `${deg}°${String(min).padStart(2, '0')}′ ${withGlyph ? SIGN_GLYPHS[idx % 12] + ' ' : ''}${sign}`;
}

export const formatDeg = (x: number) => {
  const d = Math.floor(Math.abs(x));
  const m = Math.round((Math.abs(x) - d) * 60);
  return `${x < 0 ? '−' : ''}${m === 60 ? d + 1 : d}°${String(m === 60 ? 0 : m).padStart(2, '0')}′`;
};

// ---------------------------------------------------------------------------
// Points
// ---------------------------------------------------------------------------

export type PointKey =
  | 'Sun' | 'Moon' | 'Mercury' | 'Venus' | 'Mars' | 'Jupiter' | 'Saturn'
  | 'Uranus' | 'Neptune' | 'Pluto'
  | 'NorthNode' | 'SouthNode' | 'TrueNode' | 'Lilith' | 'TrueLilith'
  | 'Asc' | 'MC' | 'Dsc' | 'IC' | 'Vertex' | 'AntiVertex' | 'EastPoint'
  | 'Fortune' | 'Spirit';

export type Point = { key: PointKey | string; name: string; glyph: string; lon: number; speed?: number };

export const PLANETS = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'] as const;
export type Planet = (typeof PLANETS)[number];
export const TRADITIONAL = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'] as const;

export const GLYPHS: Record<string, string> = {
  Sun: '☉', Moon: '☽', Mercury: '☿', Venus: '♀', Mars: '♂', Jupiter: '♃', Saturn: '♄',
  Uranus: '♅', Neptune: '♆', Pluto: '♇', NorthNode: '☊', SouthNode: '☋', TrueNode: '☊',
  Lilith: '⚸', TrueLilith: '⚸', Asc: 'AC', MC: 'MC', Dsc: 'DC', IC: 'IC', Vertex: 'Vx',
  AntiVertex: 'AVx', EastPoint: 'EP', Fortune: '⊗', Spirit: '⊕',
  Chiron: '⚷', Ceres: '⚳', Pallas: '⚴', Juno: '⚵', Vesta: '⚶', Psyche: 'Psy', Eros: 'Ero',
  AsteroidLilith: 'Lil', Amor: 'Amo', Aphrodite: 'Aph', Karma: 'Kar', Pholus: 'Pho', Nessus: 'Nes',
  Eris: 'Eri', Sedna: 'Sed', Haumea: 'Hau', Makemake: 'Mak',
  Cupido: 'Cup', Hades: 'Had', Zeus: 'Zeu', Kronos: 'Kro', Apollon: 'Apo', Admetos: 'Adm', Vulkanus: 'Vul', Poseidon: 'Pos',
};
export const NAMES: Record<string, string> = {
  NorthNode: 'North Node', SouthNode: 'South Node', TrueNode: 'True Node',
  Lilith: 'Black Moon Lilith', TrueLilith: 'True Lilith', Asc: 'Ascendant', MC: 'Midheaven',
  Dsc: 'Descendant', IC: 'Imum Coeli', AntiVertex: 'Anti-Vertex', EastPoint: 'East Point',
  Fortune: 'Lot of Fortune', Spirit: 'Lot of Spirit',
  Pallas: 'Pallas Athena', AsteroidLilith: 'Asteroid Lilith',
};
export const nameOf = (key: string) => NAMES[key] ?? key;
export const point = (key: string, lon: number, speed?: number): Point => ({
  key, name: nameOf(key), glyph: GLYPHS[key] ?? '•', lon: norm(lon), speed,
});

const BODY: Record<Planet, A.Body> = {
  Sun: A.Body.Sun, Moon: A.Body.Moon, Mercury: A.Body.Mercury, Venus: A.Body.Venus,
  Mars: A.Body.Mars, Jupiter: A.Body.Jupiter, Saturn: A.Body.Saturn, Uranus: A.Body.Uranus,
  Neptune: A.Body.Neptune, Pluto: A.Body.Pluto,
};

/** Apparent geocentric longitude on the true ecliptic of date. */
export function bodyLon(p: Planet, t: Date) {
  if (p === 'Moon') return norm(A.Ecliptic(A.GeoVector(A.Body.Moon, t, true)).elon);
  return norm(A.Ecliptic(A.GeoVector(BODY[p], t, true)).elon);
}

/** Daily motion in degrees (negative = retrograde). */
export function bodySpeed(p: Planet, t: Date) {
  const h = p === 'Moon' ? 0.1 : 0.5;
  return signedDiff(bodyLon(p, new Date(+t + h * DAY)), bodyLon(p, new Date(+t - h * DAY))) / (2 * h);
}

export function planets(t: Date, list: readonly Planet[] = PLANETS): Point[] {
  return list.map((p) => point(p, bodyLon(p, t), bodySpeed(p, t)));
}

/** Julian centuries of TT since J2000. */
const centuries = (t: Date) => A.MakeTime(t).tt / 36525;

/** Mean lunar node (Meeus 47.7). */
export function meanNode(t: Date) {
  const T = centuries(t);
  return norm(125.0445479 - 1934.1362891 * T + 0.0020754 * T * T + (T * T * T) / 467441 - (T ** 4) / 60616000);
}

/** Mean lunar apogee, "Black Moon Lilith" (Meeus 47.7, perigee + 180°). */
export function meanLilith(t: Date) {
  const T = centuries(t);
  const perigee = 83.3532465 + 4069.0137287 * T - 0.01032 * T * T - (T ** 3) / 80053 + (T ** 4) / 18999000;
  return norm(perigee + 180);
}

/** Lunar orbit as an osculating ellipse: gives the true node and true (osculating) apogee. */
function osculatingMoon(t: Date) {
  const s = A.GeoMoonState(t);
  const r = A.Ecliptic(new A.Vector(s.x, s.y, s.z, s.t)).vec;
  const v = A.Ecliptic(new A.Vector(s.vx, s.vy, s.vz, s.t)).vec;
  const cross = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const R = [r.x, r.y, r.z];
  const V = [v.x, v.y, v.z];
  const h = cross(R, V);
  const node = norm(Math.atan2(h[0], -h[1]) * DEG);
  // Earth + Moon gravitational parameter in AU³/day².
  const mu = (403503.2355 * 86400 ** 2) / 149597870.7 ** 3;
  const rLen = Math.hypot(...R);
  const vxh = cross(V, h);
  const e = vxh.map((c, i) => c / mu - R[i] / rLen);
  // Project the apogee direction (−e) onto the ecliptic.
  const apogee = norm(Math.atan2(-e[1], -e[0]) * DEG);
  return { node, apogee };
}
export const trueNode = (t: Date) => osculatingMoon(t).node;
export const trueLilith = (t: Date) => osculatingMoon(t).apogee;

export const obliquity = (t: Date) => A.e_tilt(A.MakeTime(t)).tobl;

/** Right ascension of the Midheaven (local apparent sidereal time) in degrees. */
export const ramcOf = (t: Date, lonEast: number) => norm(A.SiderealTime(t) * 15 + lonEast);

/** Ecliptic longitude of a point on the ecliptic with the given right ascension. */
const raToLon = (ra: number, eps: number) => norm(Math.atan2(Math.sin(ra * RAD), Math.cos(ra * RAD) * Math.cos(eps * RAD)) * DEG);
const lonToDec = (lon: number, eps: number) => Math.asin(Math.sin(eps * RAD) * Math.sin(lon * RAD)) * DEG;

export function mcOf(ramc: number, eps: number) {
  return raToLon(ramc, eps);
}

export function ascOf(ramc: number, eps: number, lat: number) {
  const th = ramc * RAD;
  const e = eps * RAD;
  return norm(Math.atan2(-Math.cos(th), Math.sin(th) * Math.cos(e) + Math.tan(lat * RAD) * Math.sin(e)) * DEG + 180);
}

/** East Point (equatorial ascendant): ecliptic point with RA = RAMC + 90°. */
export const eastPointOf = (ramc: number, eps: number) => raToLon(ramc + 90, eps);

/**
 * Vertex: where the ecliptic crosses the prime vertical in the west.
 * Found numerically: the ecliptic point due west whose horizon north–south component is zero.
 */
export function vertexOf(ramc: number, eps: number, lat: number) {
  const phi = lat * RAD;
  // North–south component of an ecliptic point in the local horizon frame.
  const ns = (lon: number) => {
    const dec = lonToDec(lon, eps) * RAD;
    const ra = raToLon2ra(lon, eps);
    const H = (ramc - ra) * RAD; // hour angle
    // horizon: north component = cos(phi) sin(dec) − sin(phi) cos(dec) cos(H)
    return Math.cos(phi) * Math.sin(dec) - Math.sin(phi) * Math.cos(dec) * Math.cos(H);
  };
  const westness = (lon: number) => {
    const dec = lonToDec(lon, eps) * RAD;
    const H = (ramc - raToLon2ra(lon, eps)) * RAD;
    return Math.cos(dec) * Math.sin(H); // positive = west of meridian
  };
  let best = 0;
  let bestScore = Infinity;
  for (let lon = 0; lon < 360; lon += 0.5) {
    const a = ns(lon), b = ns(lon + 0.5);
    if (Math.sign(a) !== Math.sign(b)) {
      let lo = lon, hi = lon + 0.5;
      for (let i = 0; i < 40; i++) {
        const mid = (lo + hi) / 2;
        if (Math.sign(ns(lo)) === Math.sign(ns(mid))) lo = mid; else hi = mid;
      }
      const root = norm((lo + hi) / 2);
      if (westness(root) > 0) {
        const score = Math.abs(ns(root));
        if (score < bestScore) { best = root; bestScore = score; }
      }
    }
  }
  return best;
}
function raToLon2ra(lon: number, eps: number) {
  return norm(Math.atan2(Math.sin(lon * RAD) * Math.cos(eps * RAD), Math.cos(lon * RAD)) * DEG);
}

// ---------------------------------------------------------------------------
// Houses
// ---------------------------------------------------------------------------

export type HouseSystem = 'whole' | 'placidus' | 'porphyry' | 'equal';
export const HOUSE_SYSTEMS: { id: HouseSystem; name: string; note: string }[] = [
  { id: 'whole', name: 'Whole Sign', note: 'Each house is one whole sign, starting with your rising sign. The oldest system, and the simplest.' },
  { id: 'placidus', name: 'Placidus', note: 'The most common modern system. Divides the time each degree takes to rise. Unequal houses; breaks down near the poles.' },
  { id: 'porphyry', name: 'Porphyry', note: 'Trisects each quadrant between the angles. A simple quadrant system.' },
  { id: 'equal', name: 'Equal', note: 'Twelve 30° houses measured from the exact Ascendant degree.' },
];

/** Placidus cusps 11, 12, 2, 3 by semi-arc iteration. */
function placidus(ramc: number, eps: number, lat: number, asc: number, mc: number) {
  const phi = lat * RAD;
  const cusp = (fraction: number, above: boolean) => {
    let ra = above ? ramc + fraction * 90 : ramc + 180 - fraction * 90;
    for (let i = 0; i < 60; i++) {
      const lon = raToLon(ra, eps);
      const dec = lonToDec(lon, eps) * RAD;
      const x = -Math.tan(phi) * Math.tan(dec);
      if (Math.abs(x) > 1) throw Error('Placidus houses cannot be drawn this close to the poles. Try Whole Sign or Equal.');
      const dsa = Math.acos(x) * DEG; // diurnal semi-arc
      const next = above ? ramc + fraction * dsa : ramc + 180 - fraction * (180 - dsa);
      if (Math.abs(signedDiff(next, ra)) < 1e-7) { ra = next; break; }
      ra = next;
    }
    return raToLon(ra, eps);
  };
  const c11 = cusp(1 / 3, true), c12 = cusp(2 / 3, true);
  const c2 = cusp(2 / 3, false), c3 = cusp(1 / 3, false);
  return [asc, c2, c3, mc + 180, c11 + 180, c12 + 180, asc + 180, c2 + 180, c3 + 180, mc, c11, c12].map(norm);
}

export function houseCusps(system: HouseSystem, ramc: number, eps: number, lat: number) {
  const asc = ascOf(ramc, eps, lat);
  const mc = mcOf(ramc, eps);
  switch (system) {
    case 'whole':
      return Array.from({ length: 12 }, (_, i) => norm(signIndex(asc) * 30 + i * 30));
    case 'equal':
      return Array.from({ length: 12 }, (_, i) => norm(asc + i * 30));
    case 'porphyry': {
      const q1 = norm(mc + 180 - asc) / 3; // ASC → IC
      const q2 = norm(asc + 180 - (mc + 180)) / 3; // IC → DSC
      const ic = norm(mc + 180);
      const c = [asc, asc + q1, asc + 2 * q1, ic, ic + q2, ic + 2 * q2];
      return [...c, ...c.map((x) => x + 180)].map(norm);
    }
    case 'placidus':
      return placidus(ramc, eps, lat, asc, mc);
  }
}

/** 1-based house number of a longitude given 12 cusps. */
export function houseOf(lon: number, cusps: number[]) {
  for (let i = 0; i < 12; i++) {
    const start = cusps[i];
    const end = cusps[(i + 1) % 12];
    const width = norm(end - start) || 360;
    if (norm(lon - start) < width) return i + 1;
  }
  return 1;
}

// ---------------------------------------------------------------------------
// Birth data and charts
// ---------------------------------------------------------------------------

export type Place = { name: string; lat: number; lon: number; tz: string };
export type Birth = {
  date: string; // YYYY-MM-DD
  time: string; // HH:MM local clock time
  timeKnown: boolean;
  place: Place | null;
  /** Manual UTC offset in hours. Overrides the timezone lookup when set. */
  offset?: number | null;
};

export function birthInstant(b: Birth): { utc: Date; offsetMinutes: number } {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(b.date)) throw Error('Add a birth date first.');
  const year = Number(b.date.slice(0, 4));
  if (year < 1800 || year > 2200) throw Error('Dates between 1800 and 2200 work best here.');
  const time = b.timeKnown && /^\d{2}:\d{2}$/.test(b.time) ? b.time : '12:00';
  if (b.offset != null && Number.isFinite(b.offset)) {
    if (Math.abs(b.offset) > 14) throw Error('A UTC offset should be between −14 and +14 hours.');
    const t = new Date(`${b.date}T${time}:00Z`);
    return { utc: new Date(+t - b.offset * 3_600_000), offsetMinutes: b.offset * 60 };
  }
  if (!b.place) throw Error('Add a birthplace so we know the timezone.');
  return localToUtc(b.date, time, b.place.tz);
}

export type Chart = {
  when: Date;
  offsetMinutes: number;
  birth: Birth;
  system: HouseSystem;
  timeKnown: boolean;
  planets: Point[]; // the ten planets
  points: Point[]; // nodes and Lilith
  asc: number; mc: number; dsc: number; ic: number;
  vertex: number; eastPoint: number;
  cusps: number[];
  isDay: boolean;
  eps: number; ramc: number;
};

export function castChart(b: Birth, system: HouseSystem = 'whole'): Chart {
  const { utc, offsetMinutes } = birthInstant(b);
  return chartAt(utc, b.place ?? { name: '', lat: 0, lon: 0, tz: 'UTC' }, system, b, offsetMinutes);
}

export function chartAt(when: Date, place: Place, system: HouseSystem = 'whole', birth?: Birth, offsetMinutes = 0): Chart {
  const timeKnown = birth ? birth.timeKnown && !!birth.place : true;
  if (Math.abs(place.lat) > 89.9 || Math.abs(place.lon) > 180) throw Error('That location looks off — latitude must be within ±90° and longitude within ±180°.');
  const eps = obliquity(when);
  const ramc = ramcOf(when, place.lon);
  const asc = ascOf(ramc, eps, place.lat);
  const mc = mcOf(ramc, eps);
  let cusps: number[];
  try {
    cusps = houseCusps(system, ramc, eps, place.lat);
  } catch {
    cusps = houseCusps('whole', ramc, eps, place.lat);
    system = 'whole';
  }
  const pl = planets(when);
  const nn = meanNode(when);
  const sun = pl[0].lon;
  return {
    when, offsetMinutes, system, timeKnown,
    birth: birth ?? { date: '', time: '', timeKnown: true, place },
    planets: pl,
    points: [point('NorthNode', nn, -0.053), point('SouthNode', nn + 180, -0.053), point('Lilith', meanLilith(when), 0.111)],
    asc, mc, dsc: norm(asc + 180), ic: norm(mc + 180),
    vertex: vertexOf(ramc, eps, place.lat), eastPoint: eastPointOf(ramc, eps),
    cusps,
    isDay: norm(sun - asc) > 180,
    eps, ramc,
  };
}

export function anglesOf(c: Chart): Point[] {
  return [point('Asc', c.asc), point('MC', c.mc), point('Dsc', c.dsc), point('IC', c.ic)];
}

export const find = (c: Chart, key: string) =>
  [...c.planets, ...c.points, ...anglesOf(c)].find((p) => p.key === key)!;

export const isRetro = (p: Point) => (p.speed ?? 0) < 0;

// ---------------------------------------------------------------------------
// Aspects
// ---------------------------------------------------------------------------

export type AspectType = {
  name: string; angle: number; symbol: string; major: boolean; orb: number;
  nature: 'easy' | 'hard' | 'neutral' | 'minor';
};
export const ASPECTS: AspectType[] = [
  { name: 'Conjunction', angle: 0, symbol: '☌', major: true, orb: 8, nature: 'neutral' },
  { name: 'Sextile', angle: 60, symbol: '⚹', major: true, orb: 4, nature: 'easy' },
  { name: 'Square', angle: 90, symbol: '□', major: true, orb: 7, nature: 'hard' },
  { name: 'Trine', angle: 120, symbol: '△', major: true, orb: 7, nature: 'easy' },
  { name: 'Opposition', angle: 180, symbol: '☍', major: true, orb: 8, nature: 'hard' },
  { name: 'Quincunx', angle: 150, symbol: '⚻', major: false, orb: 3, nature: 'minor' },
  { name: 'Semi-sextile', angle: 30, symbol: '⚺', major: false, orb: 2, nature: 'minor' },
  { name: 'Semi-square', angle: 45, symbol: '∠', major: false, orb: 2, nature: 'minor' },
  { name: 'Sesquiquadrate', angle: 135, symbol: '⚼', major: false, orb: 2, nature: 'minor' },
];
export const MAJOR = ASPECTS.filter((a) => a.major);

export type Aspect = { a: Point; b: Point; type: AspectType; orb: number; applying?: boolean };

type AspectOptions = { types?: AspectType[]; orbScale?: number; maxOrb?: number };

const luminary = (p: Point) => p.key === 'Sun' || p.key === 'Moon';

export function aspectBetween(a: Point, b: Point, opts: AspectOptions = {}): Aspect | null {
  const d = separation(a.lon, b.lon);
  let best: Aspect | null = null;
  for (const type of opts.types ?? MAJOR) {
    let allowed = type.orb * (opts.orbScale ?? 1);
    if (!luminary(a) && !luminary(b) && type.major) allowed -= 1;
    if (opts.maxOrb != null) allowed = Math.min(allowed, opts.maxOrb);
    const orb = Math.abs(d - type.angle);
    if (orb <= allowed && (!best || orb < best.orb)) {
      // Applying: the faster point is moving towards exactitude.
      let applying: boolean | undefined;
      if (a.speed != null && b.speed != null) {
        const step = 0.01;
        const d2 = separation(a.lon + a.speed * step, b.lon + b.speed * step);
        applying = Math.abs(d2 - type.angle) < orb;
      }
      best = { a, b, type, orb, applying };
    }
  }
  return best;
}

export function aspectsWithin(points: Point[], opts?: AspectOptions): Aspect[] {
  const out: Aspect[] = [];
  for (let i = 0; i < points.length; i++)
    for (let j = i + 1; j < points.length; j++) {
      if (isOppositeNodePair(points[i], points[j])) continue;
      const x = aspectBetween(points[i], points[j], opts);
      if (x) out.push(x);
    }
  return out.sort((x, y) => x.orb - y.orb);
}

export function aspectsAcross(a: Point[], b: Point[], opts?: AspectOptions): Aspect[] {
  const out: Aspect[] = [];
  for (const p of a) for (const q of b) {
    const x = aspectBetween(p, q, opts);
    if (x) out.push(x);
  }
  return out.sort((x, y) => x.orb - y.orb);
}

const isOppositeNodePair = (a: Point, b: Point) => {
  const pair = [a.key, b.key].sort().join();
  return pair === 'NorthNode,SouthNode' || pair === 'Asc,Dsc' || pair === 'IC,MC';
};

// ---------------------------------------------------------------------------
// Searching in time
// ---------------------------------------------------------------------------

/** Bisect a sign change of f between two times. */
export function bisect(f: (t: number) => number, lo: number, hi: number, iterations = 40) {
  let flo = f(lo);
  for (let i = 0; i < iterations; i++) {
    const mid = (lo + hi) / 2;
    const fm = f(mid);
    if (Math.sign(fm) === Math.sign(flo)) { lo = mid; flo = fm; } else hi = mid;
  }
  return new Date((lo + hi) / 2);
}

/**
 * Every moment in [start, end] when a function of longitude crosses `target`.
 * `lonAt` should return a longitude; `target` a fixed longitude.
 */
export function crossings(lonAt: (t: number) => number, target: number, start: number, end: number, stepDays: number) {
  const f = (t: number) => signedDiff(lonAt(t), target);
  const hits: Date[] = [];
  let prevT = start;
  let prev = f(start);
  for (let t = start + stepDays * DAY; t <= end + 1; t += stepDays * DAY) {
    const cur = f(t);
    if (prev !== 0 && Math.sign(cur) !== Math.sign(prev) && Math.abs(cur - prev) < 90) {
      hits.push(bisect(f, prevT, t));
    }
    prev = cur;
    prevT = t;
  }
  return hits;
}

/** Times a planet turns retrograde (R) or direct (D) between two dates. */
export function stations(p: Planet, start: Date, end: Date) {
  const out: { when: Date; turns: 'retrograde' | 'direct'; lon: number }[] = [];
  const step = p === 'Mercury' || p === 'Venus' || p === 'Mars' ? 1 : 3;
  const sp = (t: number) => bodySpeed(p, new Date(t));
  let prevT = +start;
  let prev = sp(prevT);
  for (let t = +start + step * DAY; t <= +end; t += step * DAY) {
    const cur = sp(t);
    if (Math.sign(cur) !== Math.sign(prev)) {
      const when = bisect(sp, prevT, t, 30);
      out.push({ when, turns: cur < 0 ? 'retrograde' : 'direct', lon: bodyLon(p, when) });
    }
    prev = cur;
    prevT = t;
  }
  return out;
}

/** Next sign changes of a planet. */
export function ingresses(p: Planet, start: Date, end: Date) {
  const out: { when: Date; sign: Sign; retro: boolean }[] = [];
  const step = p === 'Moon' ? 0.25 : p === 'Sun' || p === 'Mercury' || p === 'Venus' ? 1 : 2;
  let prevT = +start;
  let prev = signIndex(bodyLon(p, start));
  for (let t = +start + step * DAY; t <= +end; t += step * DAY) {
    const cur = signIndex(bodyLon(p, new Date(t)));
    if (cur !== prev) {
      const boundary = (cur - prev + 12) % 12 === 1 ? cur * 30 : prev * 30;
      const when = bisect((x) => signedDiff(bodyLon(p, new Date(x)), boundary), prevT, t, 30);
      out.push({ when, sign: SIGNS[cur], retro: (cur - prev + 12) % 12 !== 1 });
    }
    prev = cur;
    prevT = t;
  }
  return out;
}

/** Moon phase angle (Moon − Sun) 0–360. */
export const moonPhaseAngle = (t: Date) => A.MoonPhase(t);
export const illumination = (t: Date) => A.Illumination(A.Body.Moon, t).phase_fraction;

export const PHASES = [
  'New Moon', 'Waxing Crescent', 'First Quarter', 'Waxing Gibbous',
  'Full Moon', 'Waning Gibbous', 'Last Quarter', 'Waning Crescent',
] as const;
export const PHASE_GLYPHS = ['🌑', '🌒', '🌓', '🌔', '🌕', '🌖', '🌗', '🌘'];
/** The eight-phase cycle used by astrologers: each phase spans 45°. */
export const phaseIndex = (angle: number) => Math.floor(norm(angle) / 45);
/** The everyday name, centred on the exact quarters. */
export const everydayPhase = (angle: number) => Math.floor(norm(angle + 22.5) / 45) % 8;

export function nextPhases(start: Date, count: number) {
  const out: { when: Date; name: string; glyph: string; lon: number }[] = [];
  let mq = A.SearchMoonQuarter(start);
  for (let i = 0; i < count; i++) {
    const when = mq.time.date;
    out.push({ when, name: PHASES[mq.quarter * 2], glyph: PHASE_GLYPHS[mq.quarter * 2], lon: bodyLon('Moon', when) });
    mq = A.NextMoonQuarter(mq);
  }
  return out;
}

/** The last new or full moon before a moment. */
export function prenatalSyzygy(t: Date) {
  const angle = moonPhaseAngle(t);
  const target = angle < 180 ? 0 : 180;
  const back = (angle - target) / 12.19 + 2;
  const found = A.SearchMoonPhase(target, new Date(+t - back * DAY), back + 1);
  return { when: found!.date, kind: target === 0 ? 'New Moon' : 'Full Moon', lon: bodyLon('Moon', found!.date) };
}

export { A };
