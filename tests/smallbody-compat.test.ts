import { test } from 'node:test';
import assert from 'node:assert/strict';
import { IMPLEMENTATIONS } from '../lib/tools';

const melbourne = { name: 'Melbourne', lat: -37.81, lon: 144.96, tz: 'Australia/Melbourne' };
const v = {
  birth: { date: '1991-11-20', time: '11:41', timeKnown: true, place: melbourne },
  partner: { date: '1989-03-02', time: '06:15', timeKnown: true, place: { name: 'London', lat: 51.51, lon: -0.13, tz: 'Europe/London' } },
  name: 'Jane', partnerName: 'Sam', system: 'whole' as const,
} as never;

const PERSONAL = /Sun|Moon|Mercury|Venus|Mars|Jupiter|Saturn|Uranus|Neptune|Pluto|Ascendant|Midheaven/;

for (const [slug, body] of [['juno-compatibility', 'Juno'], ['chiron-synastry', 'Chiron']] as const) {
  test(`${slug} rows name ${body} and one personal point, orb ≤ 3°`, () => {
    const impl = IMPLEMENTATIONS[slug];
    assert.ok(impl, `${slug} not implemented`);
    assert.deepEqual(impl.inputs, ['birth', 'partner']);
    const r = impl.run(v);
    assert.ok(r.headline);
    const rows = r.blocks.flatMap((b) => (b.kind === 'rows' ? b.rows : [])).filter((row) => row.value);
    assert.ok(rows.length > 0, 'expected at least one contact for the fixture pair');
    for (const row of rows) {
      assert.ok(row.label.includes(body), row.label);
      assert.match(row.label.replace(body, ''), PERSONAL);
      assert.ok(parseFloat(row.value) <= 3, row.value);
    }
  });
}
