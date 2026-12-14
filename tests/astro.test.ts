/**
 * Fixture tests. Expected values come from independent, well-known events
 * (published retrograde dates, ingresses) rather than from this code's own output.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bodyLon, castChart, formatLon, houseCusps, ingresses, signOf, stations, ascOf, obliquity, ramcOf } from '../lib/astro';
import { localToUtc } from '../lib/time';
import { lifePath, expressionNumber, chaldeanNumber } from '../lib/numerology';
import { IMPLEMENTATIONS } from '../lib/tools';
import { tools } from '../data/tools';

const melbourne = { name: 'Melbourne', lat: -37.8136, lon: 144.9631, tz: 'Australia/Melbourne' };
const birth = { date: '1991-11-20', time: '11:41', timeKnown: true, place: melbourne };

test('historical timezones, including daylight saving', () => {
  assert.equal(localToUtc('1991-11-20', '11:41', 'Australia/Melbourne').offsetMinutes, 660);
  assert.equal(localToUtc('1991-06-20', '11:41', 'Australia/Melbourne').offsetMinutes, 600);
  assert.equal(localToUtc('2000-07-01', '12:00', 'America/New_York').offsetMinutes, -240);
  assert.equal(localToUtc('2000-01-15', '12:00', 'Europe/London').offsetMinutes, 0);
  assert.equal(localToUtc('2000-01-15', '12:00', 'Asia/Kolkata').offsetMinutes, 330);
});

test('Sun signs on known dates', () => {
  assert.equal(signOf(bodyLon('Sun', new Date('2024-03-21T12:00:00Z'))), 'Aries');
  assert.equal(signOf(bodyLon('Sun', new Date('2024-07-30T12:00:00Z'))), 'Leo');
  // Spring equinox 2024 was 20 March 03:06 UTC: the Sun crosses 0° Aries.
  const before = bodyLon('Sun', new Date('2024-03-20T02:50:00Z'));
  const after = bodyLon('Sun', new Date('2024-03-20T03:20:00Z'));
  assert.ok(before > 359.9 && after < 0.1, `${before} ${after}`);
});

test('Mercury retrograde 2026 matches published dates', () => {
  const s = stations('Mercury', new Date('2026-01-01'), new Date('2027-01-01')).map((x) => x.when.toISOString().slice(0, 10) + x.turns[0]);
  assert.deepEqual(s, ['2026-02-26r', '2026-03-20d', '2026-06-29r', '2026-07-23d', '2026-10-24r', '2026-11-13d']);
});

test('Saturn enters Aries in February 2026', () => {
  const i = ingresses('Saturn', new Date('2026-01-01'), new Date('2026-12-31'));
  assert.equal(i[0].sign, 'Aries');
  assert.equal(i[0].when.toISOString().slice(0, 7), '2026-02');
});

test('chart fixture: Melbourne, 20 Nov 1991, 11:41', () => {
  const c = castChart(birth, 'placidus');
  assert.equal(c.when.toISOString(), '1991-11-20T00:41:00.000Z');
  assert.equal(signOf(c.planets[0].lon), 'Scorpio');
  assert.equal(signOf(c.planets[1].lon), 'Taurus');
  assert.equal(signOf(c.asc), 'Aquarius');
  assert.equal(signOf(c.mc), 'Scorpio');
  assert.ok(Math.abs(c.cusps[0] - c.asc) < 1e-9 && Math.abs(c.cusps[9] - c.mc) < 1e-9);
  assert.match(formatLon(c.planets[0].lon), /^27°1\d′ Scorpio$/);
});

test('every house system starts at the Ascendant and runs in order', () => {
  const t = new Date('2000-07-01T16:00:00Z');
  const eps = obliquity(t), ramc = ramcOf(t, -74);
  for (const sys of ['placidus', 'porphyry', 'equal'] as const) {
    const c = houseCusps(sys, ramc, eps, 40.7);
    assert.ok(Math.abs(c[0] - ascOf(ramc, eps, 40.7)) < 1e-6, sys);
    for (let i = 0; i < 12; i++) assert.ok((c[(i + 1) % 12] - c[i] + 360) % 360 < 90, `${sys} house ${i + 1}`);
  }
});

test('numerology', () => {
  assert.equal(lifePath('1991-11-20').value, 6);
  assert.equal(lifePath('1987-11-29').value, 11);
  // J1 O6 H8 N5 = 20, S1 M4 I9 T2 H8 = 24; 44 is not a master number here, so 4 + 4 = 8.
  assert.equal(expressionNumber('John Smith').value, 8);
  assert.equal(chaldeanNumber('Ann').compound, 11);
});

test('every implemented tool runs on the fixture', () => {
  const v = {
    birth, partner: { date: '1989-03-02', time: '06:15', timeKnown: true, place: { name: 'London', lat: 51.51, lon: -0.13, tz: 'Europe/London' } },
    name: 'Jane Elizabeth Doe', partnerName: 'Sam', year: 2026, date: '2026-12-08', harmonic: 7,
    lot: { a: 'Venus', b: 'Saturn', reverse: true }, location: null, system: 'whole' as const,
  };
  for (const [slug, impl] of Object.entries(IMPLEMENTATIONS)) {
    const r = impl.run(v);
    assert.ok(r.headline && r.blocks.length, slug);
  }
  for (const slug of Object.keys(IMPLEMENTATIONS)) assert.ok(tools.find((t) => t.slug === slug), `${slug} missing from catalogue`);
});

test('unknown birth time still works for time-independent tools', () => {
  const v = { birth: { ...birth, timeKnown: false, time: '' } } as never;
  assert.ok(IMPLEMENTATIONS['sun-sign'].run({ ...(v as object), system: 'whole' } as never).headline);
  assert.throws(() => IMPLEMENTATIONS.ascendant.run({ ...(v as object), system: 'whole' } as never), /birth time/);
});

test('every catalogue tool is implemented', () => {
  const missing = tools.filter((t) => !IMPLEMENTATIONS[t.slug]).map((t) => t.slug);
  assert.deepEqual(missing, []);
  assert.equal(tools.length, 200);
});
