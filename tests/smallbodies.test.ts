import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { smallBodyLon, smallBodySpeed } from '../lib/smallbodies';
import type { SmallBodyId } from '../lib/smallbodies/states';
import { signedDiff, DAY } from '../lib/astro';

const ref: Record<string, { utc: string; lon: number }[]> = JSON.parse(
  readFileSync(new URL('./fixtures/smallbodies-reference.json', import.meta.url), 'utf8'));
const ids = Object.keys(ref).filter((k) => !k.startsWith('_')) as SmallBodyId[];

test('matches Horizons within 0.05°', () => {
  let worst = 0;
  for (const id of ids) for (const r of ref[id]) {
    const d = Math.abs(signedDiff(smallBodyLon(id, new Date(r.utc)), r.lon));
    worst = Math.max(worst, d);
    assert.ok(d <= 0.05, `${id} ${r.utc}: off by ${d.toFixed(4)}°`);
  }
  console.log(`worst error ${worst.toFixed(4)}°`);
});

test('range is enforced', () => {
  assert.throws(() => smallBodyLon('ceres', new Date('1899-12-31T00:00:00Z')), /available for 1900–2100/);
  assert.throws(() => smallBodyLon('ceres', new Date('2101-01-01T00:00:00Z')), /available for 1900–2100/);
});

test('Chiron daily track for a year is fast', () => {
  const t0 = performance.now();
  const start = Date.parse('2040-01-01T00:00:00Z');
  for (let i = 0; i < 365; i++) smallBodyLon('chiron', new Date(start + i * DAY));
  const ms = performance.now() - t0;
  assert.ok(ms < 1500, `${ms.toFixed(0)} ms`);
});

test('retrograde sign', () => {
  const [a, b] = ref.ceres.filter((r) => r.utc.startsWith('1991-11-2'));
  assert.equal(Math.sign(smallBodySpeed('ceres', new Date(a.utc))), Math.sign(signedDiff(b.lon, a.lon)));
});
