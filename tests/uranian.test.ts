import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { uranianLon, type UranianId } from '../lib/uranian';
import { signedDiff } from '../lib/astro';
import { IMPLEMENTATIONS } from '../lib/tools';

const ref: Record<string, { utc: string; lon: number }[]> = JSON.parse(
  readFileSync(new URL('./fixtures/uranian-reference.json', import.meta.url), 'utf8'));

test('matches Swiss Ephemeris within 0.05°', () => {
  let worst = 0;
  for (const id of Object.keys(ref).filter((k) => !k.startsWith('_')) as UranianId[]) {
    for (const r of ref[id]) {
      const d = Math.abs(signedDiff(uranianLon(id, new Date(r.utc)), r.lon));
      worst = Math.max(worst, d);
      assert.ok(d <= 0.05, `${id} ${r.utc}: off by ${d.toFixed(4)}°`);
    }
  }
  console.log(`worst error ${worst.toFixed(4)}°`);
});

const melbourne = { name: 'Melbourne', lat: -37.81, lon: 144.96, tz: 'Australia/Melbourne' };
const birth = { date: '1991-11-20', time: '11:41', timeKnown: true, place: melbourne };
const SLUGS = ['cupido', 'hades', 'zeus', 'kronos', 'apollon', 'admetos', 'vulkanus-and-poseidon'];

test('all seven tools run, including with an unknown time', () => {
  for (const slug of SLUGS) {
    assert.ok(IMPLEMENTATIONS[slug], `${slug} not implemented`);
    for (const b of [birth, { ...birth, timeKnown: false, time: '' }]) {
      const r = IMPLEMENTATIONS[slug].run({ birth: b, system: 'whole' } as never);
      assert.ok(r.headline && r.blocks.length, slug);
    }
  }
});

test('vulkanus-and-poseidon shows both', () => {
  const r = IMPLEMENTATIONS['vulkanus-and-poseidon'].run({ birth, system: 'whole' } as never);
  const rows = r.blocks.find((b) => b.kind === 'rows' && b.title === 'Positions') as { rows: { label: string }[] };
  assert.deepEqual(rows.rows.map((x) => x.label), ['Vulkanus', 'Poseidon']);
});
