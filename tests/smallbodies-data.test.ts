import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SMALL_BODY_STATES } from '../lib/smallbodies/states';

const REF_DATES = [
  '1905-06-01T00:00:00Z', '1912-07-01T00:00:00Z', '1950-03-15T00:00:00Z', '1991-11-20T00:41:00Z',
  '1991-11-21T00:41:00Z', '2037-07-01T00:00:00Z', '2099-06-30T00:00:00Z',
];

test('every body has 9 epochs from 1900 to 2100', () => {
  const ids = Object.keys(SMALL_BODY_STATES);
  assert.equal(ids.length, 17);
  for (const [id, b] of Object.entries(SMALL_BODY_STATES)) {
    assert.equal(b.epochs.length, 9, id);
    assert.ok(Math.abs(b.epochs[0].jdTT - 2415020.5) < 1, id);
    for (let i = 1; i < 9; i++) assert.ok(Math.abs(b.epochs[i].jdTT - b.epochs[i - 1].jdTT - 9131.25) < 2, id);
  }
});

test('states are plausible', () => {
  for (const [id, b] of Object.entries(SMALL_BODY_STATES)) {
    for (const e of b.epochs) {
      assert.ok(e.state.every(Number.isFinite), id);
      const r = Math.hypot(e.state[0], e.state[1], e.state[2]);
      assert.ok(r > 1.0 && r < 200, `${id} r=${r}`);
    }
  }
});

test('reference fixture covers every body', () => {
  const ref = JSON.parse(readFileSync(new URL('./fixtures/smallbodies-reference.json', import.meta.url), 'utf8'));
  for (const id of Object.keys(SMALL_BODY_STATES)) {
    assert.deepEqual(ref[id].map((r: { utc: string }) => r.utc), REF_DATES, id);
  }
});
