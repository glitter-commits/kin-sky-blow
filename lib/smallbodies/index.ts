// Positions for asteroids, centaurs and dwarf planets.
//
// Starting states come from NASA/JPL Horizons (see states.ts), one every 25 years
// from 1900. To find a body on a date, we take the nearest starting state and let
// astronomy-engine's GravitySimulator carry it forward or back under the pull of the
// Sun and planets, one step (usually a day) at a time. Each step's position is cached, so scanning
// decades (as Chiron return does) only pays for each step once.

import { A, DAY, norm, point, type Point } from '../astro';
import { SMALL_BODY_STATES, type SmallBodyId } from './states';

export type { SmallBodyId } from './states';

/** Each body's key in GLYPHS / NAMES / PLANET, and its catalogue slug. */
export const SMALL_BODIES: { id: SmallBodyId; key: string; slug: string }[] = [
  { id: 'chiron', key: 'Chiron', slug: 'chiron' },
  { id: 'ceres', key: 'Ceres', slug: 'ceres' },
  { id: 'pallas', key: 'Pallas', slug: 'pallas-athena' },
  { id: 'juno', key: 'Juno', slug: 'juno' },
  { id: 'vesta', key: 'Vesta', slug: 'vesta' },
  { id: 'psyche', key: 'Psyche', slug: 'psyche' },
  { id: 'eros', key: 'Eros', slug: 'eros' },
  { id: 'lilith1181', key: 'AsteroidLilith', slug: 'asteroid-lilith' },
  { id: 'amor', key: 'Amor', slug: 'amor' },
  { id: 'aphrodite', key: 'Aphrodite', slug: 'aphrodite' },
  { id: 'karma', key: 'Karma', slug: 'karma' },
  { id: 'pholus', key: 'Pholus', slug: 'pholus' },
  { id: 'nessus', key: 'Nessus', slug: 'nessus' },
  { id: 'eris', key: 'Eris', slug: 'eris' },
  { id: 'sedna', key: 'Sedna', slug: 'sedna' },
  { id: 'haumea', key: 'Haumea', slug: 'haumea' },
  { id: 'makemake', key: 'Makemake', slug: 'makemake' },
];

const RANGE_START = Date.parse('1900-01-01T00:00:00Z');
const RANGE_END = Date.parse('2101-01-01T00:00:00Z');
const RANGE_MESSAGE = 'Asteroid positions are available for 1900–2100.';
const J2000 = 2451545.0;
const C_AU_PER_DAY = 173.1446326846693;

export function assertSmallBodyRange(t: Date): void {
  const ms = t.getTime();
  if (!(ms >= RANGE_START && ms < RANGE_END)) throw new Error(RANGE_MESSAGE);
}

type Track = { sim: A.GravitySimulator; day: number; dir: 1 | -1; samples: Map<number, A.Vector> };

// Near-Earth asteroids swing past the Earth, where a one-day step is too coarse
// (it drifts by ~0.2° over 12 years). They get quarter-day steps instead.
const STEP_DAYS: Partial<Record<SmallBodyId, number>> = { eros: 0.25, amor: 0.25 };
const tracks = new Map<string, Track>();

/** TT days since J2000 for a JS Date (UTC). */
function ttDays(t: Date): number {
  return A.MakeTime(t).tt;
}

function nearestEpoch(id: SmallBodyId, tt: number) {
  const epochs = SMALL_BODY_STATES[id].epochs;
  let best = 0;
  for (let i = 1; i < epochs.length; i++) {
    if (Math.abs(epochs[i].jdTT - J2000 - tt) < Math.abs(epochs[best].jdTT - J2000 - tt)) best = i;
  }
  return { index: best, epoch: epochs[best] };
}

function trackFor(id: SmallBodyId, index: number, epoch: { jdTT: number; state: number[] }, dir: 1 | -1): Track {
  const key = `${id}:${index}:${dir}`;
  let track = tracks.get(key);
  if (!track) {
    const time = A.AstroTime.FromTerrestrialTime(epoch.jdTT - J2000);
    const [x, y, z, vx, vy, vz] = epoch.state;
    const sim = new A.GravitySimulator(A.Body.Sun, time, [new A.StateVector(x, y, z, vx, vy, vz, time)]);
    const samples = new Map<number, A.Vector>([[0, new A.Vector(x, y, z, time)]]);
    track = { sim, day: 0, dir, samples };
    tracks.set(key, track);
  }
  return track;
}

/** Heliocentric J2000 equatorial position of a body at a TT time (days since J2000). */
function helio(id: SmallBodyId, tt: number): A.Vector {
  const { index, epoch } = nearestEpoch(id, tt);
  const offset = tt - (epoch.jdTT - J2000);
  const dir: 1 | -1 = offset >= 0 ? 1 : -1;
  const track = trackFor(id, index, epoch, dir);
  const h = STEP_DAYS[id] ?? 1;
  const steps = Math.abs(offset) / h;
  const lo = Math.floor(steps);
  while (track.day < lo + 1) {
    track.day += 1;
    const when = A.AstroTime.FromTerrestrialTime(epoch.jdTT - J2000 + dir * track.day * h);
    const [s] = track.sim.Update(when);
    track.samples.set(track.day, new A.Vector(s.x, s.y, s.z, when));
  }
  const a = track.samples.get(lo)!;
  const b = track.samples.get(lo + 1)!;
  const f = steps - lo;
  const time = A.AstroTime.FromTerrestrialTime(tt);
  return new A.Vector(a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f, a.z + (b.z - a.z) * f, time);
}

/** Apparent geocentric longitude on the true ecliptic of date, 0–360°. */
export function smallBodyLon(id: SmallBodyId, t: Date): number {
  assertSmallBodyRange(t);
  const time = A.MakeTime(t);
  const earth = A.HelioVector(A.Body.Earth, time);
  const now = helio(id, time.tt);
  const tau = Math.hypot(now.x - earth.x, now.y - earth.y, now.z - earth.z) / C_AU_PER_DAY;
  const seen = helio(id, time.tt - tau);
  const geo = new A.Vector(seen.x - earth.x, seen.y - earth.y, seen.z - earth.z, time);
  return norm(A.Ecliptic(geo).elon);
}

/** Speed in longitude, degrees per day (negative when retrograde). */
export function smallBodySpeed(id: SmallBodyId, t: Date): number {
  const before = smallBodyLon(id, new Date(t.getTime() - DAY / 2));
  const after = smallBodyLon(id, new Date(t.getTime() + DAY / 2));
  return ((after - before + 540) % 360) - 180;
}

/** A chart point for a small body, keyed as in SMALL_BODIES. */
export function smallBodyPoint(id: SmallBodyId, t: Date): Point {
  const key = SMALL_BODIES.find((b) => b.id === id)!.key;
  return point(key, smallBodyLon(id, t), smallBodySpeed(id, t));
}
