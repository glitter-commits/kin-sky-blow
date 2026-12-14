// The eight hypothetical "transneptunian" points of the Hamburg School of
// Uranian astrology (Alfred Witte and Friedrich Sieggrün). They are not real
// bodies: each is defined by a fixed Kepler orbit. The elements below are as
// published in the Swiss Ephemeris file seorbel.txt (epoch and equinox J1900).

import { A, norm } from './astro';

export type UranianId = 'Cupido' | 'Hades' | 'Zeus' | 'Kronos' | 'Apollon' | 'Admetos' | 'Vulkanus' | 'Poseidon';

/** M₀ (°), a (AU), e, ω (°), Ω (°), i (°) at JD 2415020.0 (J1900), J1900 ecliptic. */
const ELEMENTS: Record<UranianId, [number, number, number, number, number, number]> = {
  Cupido: [163.7409, 40.99837, 0.0046, 171.4333, 129.8325, 1.0833],
  Hades: [27.6496, 50.66744, 0.00245, 148.1796, 161.3339, 1.05],
  Zeus: [165.1232, 59.21436, 0.0012, 299.044, 0, 0],
  Kronos: [169.0193, 64.8169, 0.00305, 208.8801, 0, 0],
  Apollon: [138.0533, 70.29949, 0, 0, 0, 0],
  Admetos: [351.335, 73.62765, 0, 0, 0, 0],
  Vulkanus: [55.8983, 77.25568, 0, 0, 0, 0],
  Poseidon: [165.5163, 83.66907, 0, 0, 0, 0],
};

export const URANIAN_IDS = Object.keys(ELEMENTS) as UranianId[];

const RAD = Math.PI / 180;
const J1900 = 2415020.0;
const J2000 = 2451545.0;
const OBLIQUITY_J1900 = 23.452294 * RAD;
const GAUSS_DEG_PER_DAY = 0.9856076686;
// J1900 equator/equinox → J2000 (EQJ). Nutation is included (EQD is the true
// equator); it moves the result by at most ~0.005°, well inside our tolerance.
const TO_EQJ = A.Rotation_EQD_EQJ(A.AstroTime.FromTerrestrialTime(J1900 - J2000));

/** Heliocentric position in the J2000 equatorial frame, AU. */
function helio(id: UranianId, jdTT: number): A.Vector {
  const [m0, a, e, w, node, inc] = ELEMENTS[id];
  const n = GAUSS_DEG_PER_DAY / Math.pow(a, 1.5);
  const M = norm(m0 + n * (jdTT - J1900)) * RAD;
  let E = M;
  for (let k = 0; k < 10; k++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  // Position in the orbital plane, perihelion along +x.
  const px = a * (Math.cos(E) - e);
  const py = a * Math.sqrt(1 - e * e) * Math.sin(E);
  // Rotate by ω, i, Ω into the J1900 ecliptic.
  const cw = Math.cos(w * RAD), sw = Math.sin(w * RAD);
  const cn = Math.cos(node * RAD), sn = Math.sin(node * RAD);
  const ci = Math.cos(inc * RAD), si = Math.sin(inc * RAD);
  const xo = px * cw - py * sw, yo = px * sw + py * cw;
  const x = xo * cn - yo * ci * sn;
  const y = xo * sn + yo * ci * cn;
  const z = yo * si;
  // J1900 ecliptic → J1900 equator → J2000 equator.
  const ce = Math.cos(OBLIQUITY_J1900), se = Math.sin(OBLIQUITY_J1900);
  const time = A.AstroTime.FromTerrestrialTime(jdTT - J2000);
  return A.RotateVector(TO_EQJ, new A.Vector(x, y * ce - z * se, y * se + z * ce, time));
}

/** Geocentric longitude on the true ecliptic of date, 0–360°. */
export function uranianLon(id: UranianId, t: Date): number {
  const time = A.MakeTime(t);
  const body = helio(id, time.tt + J2000);
  const earth = A.HelioVector(A.Body.Earth, time);
  const geo = new A.Vector(body.x - earth.x, body.y - earth.y, body.z - earth.z, time);
  return norm(A.Ecliptic(geo).elon);
}
