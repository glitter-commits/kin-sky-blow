// Dev-only: fetches reference positions for the eight Uranian (Hamburg School)
// points from Astrodienst's public swetest page, which runs the Swiss Ephemeris.
// Used only by tests/uranian.test.ts. The app never calls it.
//   node scripts/fetch-uranian-reference.mjs
import { writeFileSync } from 'node:fs';

const REF_DATES = [
  '1905-06-01T00:00:00Z', '1912-07-01T00:00:00Z', '1950-03-15T00:00:00Z', '1991-11-20T00:41:00Z',
  '1991-11-21T00:41:00Z', '2037-07-01T00:00:00Z', '2099-06-30T00:00:00Z',
];
const NAMES = { Cupido: 'Cupido', Hades: 'Hades', Zeus: 'Zeus', Kronos: 'Kronos', Apollon: 'Apollon', Admetos: 'Admetos', Vulcanus: 'Vulkanus', Poseidon: 'Poseidon' };
const out = Object.fromEntries(Object.values(NAMES).map((n) => [n, []]));
let version = '';

for (const iso of REF_DATES) {
  const d = new Date(iso);
  const date = `${d.getUTCDate()}.${d.getUTCMonth() + 1}.${d.getUTCFullYear()}`;
  const ut = `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
  const q = new URLSearchParams({ b: date, n: '1', s: '1', p: 'JKLMNOPQ', e: '-eswe', f: 'PlL', arg: `-ut${ut}` });
  const html = await (await fetch(`https://www.astro.com/cgi/swetest.cgi?${q}`)).text();
  const text = html.replace(/<[^>]*>/g, '');
  version ||= text.match(/version ([\d.]+)/)?.[1] ?? '';
  for (const [name, id] of Object.entries(NAMES)) {
    const m = text.match(new RegExp(`^${name}\\s+([\\d.]+)`, 'm'));
    if (!m) throw new Error(`${name} missing for ${iso}`);
    out[id].push({ utc: iso, lon: Number(m[1]) });
  }
  console.log(iso, Object.values(out).map((a) => a.at(-1).lon.toFixed(3)).join(' '));
  await new Promise((r) => setTimeout(r, 1000));
}
writeFileSync('tests/fixtures/uranian-reference.json', JSON.stringify(
  { _source: `Swiss Ephemeris ${version} via astro.com swetest, apparent geocentric longitude of date, fetched ${new Date().toISOString().slice(0, 10)}`, ...out }, null, 1));
