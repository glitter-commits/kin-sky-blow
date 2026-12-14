import { test } from 'node:test';
import assert from 'node:assert/strict';
import { IMPLEMENTATIONS } from '../lib/tools';

const melbourne = { name: 'Melbourne', lat: -37.81, lon: 144.96, tz: 'Australia/Melbourne' };
const birth = { date: '1991-11-20', time: '11:41', timeKnown: true, place: melbourne };
const v = {
  birth, partner: { date: '1989-03-02', time: '06:15', timeKnown: true, place: { name: 'London', lat: 51.51, lon: -0.13, tz: 'Europe/London' } },
  name: 'Jane Elizabeth Doe', partnerName: 'Sam', year: 2026, date: '2026-12-08', harmonic: 7,
  lot: { a: 'Venus', b: 'Saturn', reverse: true }, location: null, system: 'whole' as const,
} as never;

export const BODY_SLUGS = ['chiron', 'ceres', 'pallas-athena', 'juno', 'vesta', 'psyche', 'eros', 'asteroid-lilith', 'amor',
  'aphrodite', 'karma', 'pholus', 'nessus', 'eris', 'sedna', 'haumea', 'makemake'];

test('all 17 body pages and chiron-return run on the fixture', () => {
  for (const slug of [...BODY_SLUGS, 'chiron-return']) {
    assert.ok(IMPLEMENTATIONS[slug], `${slug} not implemented`);
    const t0 = performance.now();
    const r = IMPLEMENTATIONS[slug].run(v);
    const ms = performance.now() - t0;
    assert.ok(r.headline && r.blocks.length, slug);
    assert.ok(ms < 1500, `${slug} took ${ms.toFixed(0)} ms`);
  }
});

test('unknown birth time: no house, no throw', () => {
  const r = IMPLEMENTATIONS.ceres.run({ ...(v as object), birth: { ...birth, timeKnown: false, time: '' } } as never);
  const first = r.blocks.find((b) => b.kind === 'text') as { title?: string };
  assert.ok(!/house/.test(first.title ?? ''), first.title);
});

test('out-of-range birth gives the friendly error', () => {
  assert.throws(() => IMPLEMENTATIONS.ceres.run({ ...(v as object), birth: { ...birth, date: '1890-05-01' } } as never), /available for 1900–2100/);
});

test('chiron-return headline names an age between 48 and 52', () => {
  assert.match(IMPLEMENTATIONS['chiron-return'].run(v).headline ?? '', /age (4[89]|5[0-2])/);
});
