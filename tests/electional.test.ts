import { test } from 'node:test';
import assert from 'node:assert/strict';
import { electionalWindows, scoreSlot } from '../lib/electional';
import { voidPeriods } from '../lib/tools/timing';
import { IMPLEMENTATIONS } from '../lib/tools';
import { DAY } from '../lib/astro';

const melbourne = { name: 'Melbourne', lat: -37.81, lon: 144.96, tz: 'Australia/Melbourne' };

test('mercury retrograde counts against contracts only', () => {
  const t = new Date('2026-03-05T12:00:00Z');
  assert.ok(scoreSlot('contract', melbourne, t).reasons.some((r) => r.id === 'mercury-rx'));
  assert.ok(!scoreSlot('romance', melbourne, t).reasons.some((r) => r.id === 'mercury-rx'));
});

const start = new Date('2026-12-08T00:00:00Z');
const windows = electionalWindows('begin', melbourne, start);

test('no window overlaps a void-of-course Moon', () => {
  const voids = voidPeriods(new Date(+start - 3 * DAY), 34);
  for (const w of windows) for (const p of voids) {
    assert.ok(!(+w.start < +p.to && +w.end > +p.from!), `${w.start.toISOString()} overlaps void ${p.from!.toISOString()}–${p.to.toISOString()}`);
  }
});

test('windows are well-formed', () => {
  assert.ok(windows.length > 0 && windows.length <= 5);
  for (const w of windows) {
    assert.ok(+w.end > +w.start);
    assert.ok(w.reasons.length > 0);
  }
  for (let i = 1; i < windows.length; i++) assert.ok(windows[i - 1].score >= windows[i].score);
});

test('location problems are explained', () => {
  const tool = IMPLEMENTATIONS['electional-astrology-finder'];
  assert.ok(tool, 'not implemented');
  const base = { intention: 'begin', birth: { date: '', time: '', timeKnown: false, place: null }, system: 'whole' };
  assert.throws(() => tool.run({ ...base, location: null } as never), /Choose a location/);
  assert.throws(() => tool.run({ ...base, location: { ...melbourne, lat: 70 } } as never), /below 66°/);
});
