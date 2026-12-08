# The Last 28 Tools Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make all 200 catalogue tools live: 18 small bodies plus Chiron return, 2 small-body compatibility tools, 7 Uranian points and an electional finder.

**Architecture:** Orbital data is fetched once by dev scripts and committed. At runtime, small bodies are integrated with astronomy-engine’s `GravitySimulator` from the nearest committed epoch; Uranian points are solved from fixed Kepler elements. Each new tool is a `ToolImpl` registered in `lib/tools/index.ts`, following the v0.2 patterns.

**Tech Stack:** Next.js 15, TypeScript, astronomy-engine 2.1, `node:test` via `tsx`. Dev-only: JPL Horizons API, and pyswisseph for the Uranian test fixtures.

**Spec:** `docs/superpowers/specs/2026-12-08-remaining-tools-design.md`

## Global Constraints

- No runtime network requests. Every orbital number ships in the repo.
- No new runtime dependencies (`package.json` `dependencies` is unchanged).
- Small-body range is 1900-01-01 to 2100-12-31. Outside it, throw exactly: `Asteroid positions are available for 1900–2100.`
- Accuracy: small bodies and Uranian points must be within 0.05° of the reference longitude.
- Any single tool run on the test fixture must take under 1.5 s in Node.
- Copy follows the existing voice: second person, British spelling, reflective rather than predictive. Each tool’s `notes` names the convention or data source it used.
- `npm test`, `npm run typecheck` and `npm run build` all pass at the end of every task.

## Review Focus

1. **A date exactly between two epochs (e.g. 1912-07-01, the furthest the integrator ever runs).** Expect the same 0.05° accuracy. Pinned by the reference dates in Task 1 and the accuracy test in Task 2.
2. **A birth before 1900 or after 2100 opening an asteroid page.** Expect the friendly range error, not a wrong position. Pinned in Task 2 and in Task 3’s tool test.
3. **An unknown birth time on a small-body or Uranian page.** Expect the sign and contacts, with no house and no crash. Pinned in Task 3 and Task 5.
4. **A long scan such as Chiron return (~55 years) on a slow device.** Expect it to finish within budget, thanks to the integrator’s cache. Pinned by the timing test in Task 3.
5. **The electional finder with no location, or above 66° latitude.** Expect a clear message asking for a location or explaining the limit. Pinned in Task 6.

---

### Task 1: Small-body data and reference fixtures

**Files:**
- Create: `scripts/fetch-smallbodies.mjs`
- Create (generated, committed): `lib/smallbodies/states.ts`, `tests/fixtures/smallbodies-reference.json`
- Test: `tests/smallbodies-data.test.ts`

**Interfaces:**
- Produces: `export type SmallBodyId = 'chiron' | 'ceres' | 'pallas' | 'juno' | 'vesta' | 'psyche' | 'eros' | 'lilith1181' | 'amor' | 'aphrodite' | 'karma' | 'pholus' | 'nessus' | 'eris' | 'sedna' | 'haumea' | 'makemake'`
- Produces: `export const SMALL_BODY_STATES: Record<SmallBodyId, { horizonsId: string; epochs: { jdTT: number; state: [number, number, number, number, number, number] }[] }>`. States are heliocentric, ICRF/J2000 equatorial, in AU and AU/day.
- Produces: `tests/fixtures/smallbodies-reference.json` with shape `{ [id: string]: { utc: string; lon: number }[] }`. `lon` is the Horizons geocentric ecliptic-of-date longitude (quantity 31).

> **Needs network:** `ssd.jpl.nasa.gov` is currently blocked in this environment. Ask the user to allow it before starting this task.

- [ ] **Step 1: Write the failing test** `tests/smallbodies-data.test.ts`
  - `test('every body has 9 epochs from 1900 to 2100')`: for each id, `epochs.length === 9`, the first `jdTT` is within 1 of 2415020.5 (1900-01-01), and consecutive epochs are 25 years apart (`Math.abs(diff - 9131.25) < 2`).
  - `test('states are plausible')`: heliocentric distance `Math.hypot(x, y, z)` is between 1.5 and 100 AU, and every number is finite.
  - `test('reference fixture covers every body')`: each id has exactly these UTC dates: `1905-06-01T00:00:00Z`, `1912-07-01T00:00:00Z`, `1950-03-15T00:00:00Z`, `1991-11-20T00:41:00Z`, `1991-11-21T00:41:00Z`, `2037-07-01T00:00:00Z`, `2099-06-30T00:00:00Z`.
- [ ] **Step 2: Run** `node --import tsx --test tests/smallbodies-data.test.ts`. Expected: FAIL (module not found).
- [ ] **Step 3: Write `scripts/fetch-smallbodies.mjs`.** For each body, call `https://ssd.jpl.nasa.gov/api/horizons.api` with:
  - Vectors: `format=json`, `COMMAND='<number>;'`, `EPHEM_TYPE=VECTORS`, `CENTER='500@10'`, `REF_PLANE=FRAME`, `REF_SYSTEM=ICRF`, `OUT_UNITS=AU-D`, `VEC_TABLE=2`, `TIME_TYPE=TT`, and `TLIST` set to the 9 epoch JDs.
  - Reference longitudes: `EPHEM_TYPE=OBSERVER`, `CENTER='500@399'`, `QUANTITIES='31'`, `TLIST` set to the 6 dates above (UT).

  Parse between `$$SOE` and `$$EOE`, and write both files with a header comment giving the source and fetch date. Wait 1 s between requests. Horizons numbers: 2060, 1, 2, 3, 4, 16, 433, 1181, 1221, 1388, 3811, 5145, 7066, 136199, 90377, 136108, 136472.
- [ ] **Step 4: Run** `node scripts/fetch-smallbodies.mjs`, then the Step 2 command. Expected: PASS.
- [ ] **Step 5: Commit** `git add scripts/fetch-smallbodies.mjs lib/smallbodies/states.ts tests/fixtures/smallbodies-reference.json tests/smallbodies-data.test.ts && git commit -m "data: small-body state vectors and Horizons reference longitudes"`

### Task 2: Small-body position engine

**Files:**
- Create: `lib/smallbodies/index.ts`
- Test: `tests/smallbodies.test.ts`

**Interfaces:**
- Consumes: `SMALL_BODY_STATES`, `SmallBodyId` (Task 1); `norm`, `signedDiff`, `DAY` from `lib/astro.ts`.
- Produces: `smallBodyLon(id: SmallBodyId, t: Date): number`, which returns the apparent geocentric longitude on the true ecliptic of date, in degrees 0–360.
- Produces: `smallBodySpeed(id: SmallBodyId, t: Date): number`, in °/day, computed by central difference over ±0.5 day.
- Produces: `assertSmallBodyRange(t: Date): void`, which throws the Global Constraints message.

- [ ] **Step 1: Write the failing tests**
  - `test('matches Horizons within 0.05°')`: for every entry in the reference fixture, `Math.abs(signedDiff(smallBodyLon(id, new Date(utc)), lon)) <= 0.05`.
  - `test('range is enforced')`: `assert.throws(() => smallBodyLon('ceres', new Date('1899-12-31T00:00:00Z')), /available for 1900–2100/)`, and the same for `2101-01-01`.
  - `test('Chiron daily track for a year is fast')`: 365 calls to `smallBodyLon('chiron', …)` on consecutive days finish in under 1500 ms.
  - `test('retrograde sign')`: the sign of `smallBodySpeed('ceres', …)` matches the sign of the day-to-day change in the fixture between two adjacent days (fixture values at 1991-11-20 and 1991-11-21)
- [ ] **Step 2: Run** `node --import tsx --test tests/smallbodies.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement in `lib/smallbodies/index.ts`.** The approach, since the signatures leave it open:
  1. Pick the epoch nearest to `t`. Build `new A.GravitySimulator(A.Body.Sun, epochTime, [stateVector])` once per (body, epoch), and cache it along with a `Map<dayIndex, A.Vector>` of heliocentric positions sampled at whole TT days.
  2. Step the simulator one day at a time towards the target (`Update`), storing each sample. For a fractional day, interpolate linearly between the two cached samples.
  3. Light time: `τ = |helioBody(t) − helioEarth(t)| / 173.1446` days. Use `helioBody(t − τ) − A.HelioVector(A.Body.Earth, t)` (one iteration).
  4. Convert with `A.Ecliptic(vec).elon` (true ecliptic of date), then `norm`.
- [ ] **Step 4: Run** the Step 2 command. Expected: PASS.
- [ ] **Step 5: Commit** `git commit -m "feat: integrate small-body positions with GravitySimulator"`

### Task 3: Asteroid and dwarf-planet tools, plus Chiron return

**Files:**
- Modify: `lib/astro.ts` (`GLYPHS`, `NAMES`), `lib/meaning.ts` (`PLANET`), `lib/tools/points.ts` (export `pointPage`, add the tools), `lib/tools/timing.ts` (`chiron-return`)
- Test: `tests/smallbody-tools.test.ts`

**Interfaces:**
- Consumes: `smallBodyLon`, `smallBodySpeed`, `assertSmallBodyRange` (Task 2); the existing `chartOf`, `natalPoints`, `crossings`, `point`.
- Produces: `export function pointPage(key: string, lonOf: (c: Chart) => number, about: string, extra?: (c: Chart, lon: number) => string[], needsTime?: boolean): ToolImpl` (the existing function, now exported).
- Produces: `export function smallBodyPoint(id: SmallBodyId, t: Date): Point` in `lib/smallbodies/index.ts`, with key = the catalogue `PLANET` key below.
- Keys, glyphs and slugs:
  - `Chiron ⚷ chiron`, `Ceres ⚳ ceres`, `Pallas ⚴ pallas-athena`, `Juno ⚵ juno`, `Vesta ⚶ vesta`
  - `Psyche Psy psyche`, `Eros Ero eros`, `AsteroidLilith Lil asteroid-lilith`, `Amor Amo amor`, `Aphrodite Aph aphrodite`
  - `Karma Kar karma`, `Pholus Pho pholus`, `Nessus Nes nessus`, `Eris Eri eris`, `Sedna Sed sedna`, `Haumea Hau haumea`, `Makemake Mak makemake`

- [ ] **Step 1: Write the failing tests**
  - `test('all 17 body pages and chiron-return run on the fixture')`: each slug’s `IMPLEMENTATIONS[slug].run(v)` returns a `headline` and a non-empty `blocks`, where `v` is the fixture from `tests/astro.test.ts`. `chiron-return` takes under 1500 ms.
  - `test('unknown birth time: no house, no throw')`: `IMPLEMENTATIONS.ceres.run({ ...v, birth: { ...v.birth, timeKnown: false, time: '' } })` succeeds, and its first text block title has no `'house'`.
  - `test('out-of-range birth gives the friendly error')`: a `1890-05-01` birth throws `/available for 1900–2100/`.
  - `test('chiron-return headline names an age between 48 and 52')`: matches `/age (4[89]|5[0-2])/` for the 1991 fixture.
- [ ] **Step 2: Run** `node --import tsx --test tests/smallbody-tools.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - Add the 17 `PLANET` entries (`theme`, `asks`, `short`) in the house voice. For example, Chiron: theme `'your deepest wound, and the wisdom you find by tending it'`.
  - Register each body as `pointPage(key, (c) => smallBodyLon(id, c.when), about)`. The `about` line says what the body is and, in `notes`, `Position integrated from JPL Horizons data.`
  - `chiron-return`: `crossings` on `smallBodyLon('chiron', …)` against natal Chiron from birth+40 to birth+60 years with a 5-day step, grouped like `planetReturn`, with the lead explaining the ~50-year cycle. If any part of the window falls after 2100, end the scan at 2100-12-31 and add a note saying so.
- [ ] **Step 4: Run** the Step 2 command, then `npm test`. Expected: PASS.
- [ ] **Step 5: Commit** `git commit -m "feat: asteroid, centaur and dwarf-planet tools; Chiron return"`

### Task 4: Juno compatibility and Chiron synastry

**Files:**
- Modify: `lib/tools/compat.ts`
- Test: `tests/smallbody-compat.test.ts`

**Interfaces:**
- Consumes: `smallBodyPoint` (Task 3); the existing `natalPoints`, `aspectsAcross`, `chartOf`, `partnerChart`.
- Produces: tools `juno-compatibility` and `chiron-synastry`, with inputs `['birth', 'partner']`.

- [ ] **Step 1: Write the failing test.** Both tools run on the fixture pair. Each row’s label names Juno (or Chiron) and one personal point. Orb ≤ 3° (`maxOrb: 3`).
- [ ] **Step 2: Run** `node --import tsx --test tests/smallbody-compat.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** cross-aspects in both directions: each person’s Juno (or Chiron) against the other’s planets plus Ascendant/MC when known. Reuse the `synRow` style. Leads: Juno is commitment needs; Chiron is where you touch old wounds, gently.
- [ ] **Step 4: Run** the test and `npm test`. Expected: PASS.
- [ ] **Step 5: Commit** `git commit -m "feat: Juno compatibility and Chiron synastry"`

### Task 5: Uranian hypothetical points

**Files:**
- Create: `lib/uranian.ts`, `scripts/uranian-reference.py` (dev-only), `tests/fixtures/uranian-reference.json` (generated)
- Modify: `lib/astro.ts` (`GLYPHS`, `NAMES`), `lib/meaning.ts` (`PLANET`), `lib/tools/harmonics.ts`
- Test: `tests/uranian.test.ts`

> **Needs approval:** pyswisseph (AGPL) is used only to generate the test fixture. It is never imported by the app. Confirm with the user before installing it.

**Interfaces:**
- Produces: `export type UranianId = 'Cupido' | 'Hades' | 'Zeus' | 'Kronos' | 'Apollon' | 'Admetos' | 'Vulkanus' | 'Poseidon'`
- Produces: `export function uranianLon(id: UranianId, t: Date): number` (geocentric, true ecliptic of date).
- Elements (epoch and equinox J1900, JD 2415020.0), from Swiss Ephemeris `seorbel.txt`. Columns are M₀°, a (AU), e, ω°, Ω°, i°:

  | Body | M₀° | a (AU) | e | ω° | Ω° | i° |
  |---|---|---|---|---|---|---|
  | Cupido | 163.7409 | 40.99837 | 0.00460 | 171.4333 | 129.8325 | 1.0833 |
  | Hades | 27.6496 | 50.66744 | 0.00245 | 148.1796 | 161.3339 | 1.0500 |
  | Zeus | 165.1232 | 59.21436 | 0.00120 | 299.0440 | 0 | 0 |
  | Kronos | 169.0193 | 64.81690 | 0.00305 | 208.8801 | 0 | 0 |
  | Apollon | 138.0533 | 70.29949 | 0 | 0 | 0 | 0 |
  | Admetos | 351.3350 | 73.62765 | 0 | 0 | 0 | 0 |
  | Vulkanus | 55.8983 | 77.25568 | 0 | 0 | 0 | 0 |
  | Poseidon | 165.5163 | 83.66907 | 0 | 0 | 0 | 0 |

- [ ] **Step 1: Generate the fixture.** `scripts/uranian-reference.py` writes `swe.calc_ut` longitudes for `swe.CUPIDO + k` (k = 0..7) at the seven Task 1 dates, as `{ [id]: { utc, lon }[] }`.
- [ ] **Step 2: Write the failing tests**
  - `test('matches Swiss Ephemeris within 0.05°')` over the fixture.
  - `test('all seven tools run, including with an unknown time')`.
  - `test('vulkanus-and-poseidon shows both')`: two rows, labelled `Vulkanus` and `Poseidon`.
- [ ] **Step 3: Run** `node --import tsx --test tests/uranian.test.ts`. Expected: FAIL.
- [ ] **Step 4: Implement `uranianLon`.**
  1. Mean motion `n = 0.9856076686 / a^1.5` °/day, so `M = M₀ + n·(jdTT − 2415020.0)`. Solve Kepler’s equation (Newton, 10 iterations).
  2. Get the heliocentric position in the J1900 ecliptic frame from (ω, Ω, i).
  3. Rotate to the J1900 mean equator using obliquity 23.452294°.
  4. Rotate to EQJ with `A.RotateVector(A.Rotation_EQD_EQJ(J1900), v)`.
  5. Subtract `A.HelioVector(A.Body.Earth, t)`.
  6. Take `A.Ecliptic(vec).elon` and `norm` it.

  Register the tools with `pointPage`; each lead explains the point in Hamburg School terms. Notes: `Witte/Sieggrün hypothetical points; elements as published in Swiss Ephemeris seorbel.txt.`
- [ ] **Step 5: Run** the Step 3 command and `npm test`. Expected: PASS.
- [ ] **Step 6: Commit** `git commit -m "feat: Uranian hypothetical points"`

### Task 6: Electional finder

**Files:**
- Create: `lib/electional.ts`
- Modify: `lib/tools/types.ts` (add `'intention'` to `Input`, and `intention: Intention` to `Values`), `components/Calculator.tsx` (an intention `<select>`), `lib/tools/timing.ts` (register the tool)
- Test: `tests/electional.test.ts`

**Interfaces:**
- Consumes: `voidPeriods(start, days)` from `lib/tools/timing.ts`; `chartAt`, `bodySpeed`, `moonPhaseAngle`, `aspectBetween`, `separation` from `lib/astro.ts`.
- Produces: `export type Intention = 'begin' | 'contract' | 'romance' | 'travel' | 'move' | 'launch'`
- Produces: `export type Window = { start: Date; end: Date; score: number; reasons: { id: string; text: string; weight: number }[] }`
- Produces: `export function scoreSlot(intention: Intention, place: Place, t: Date): { score: number; reasons: Window['reasons']; excluded: boolean }`
- Produces: `export function electionalWindows(intention: Intention, place: Place, start: Date, days?: number): Window[]` (default 30 days; top 5, sorted by score descending, then earliest).
- Rule table, exported as `RULES`. `id`, applies to, weight:
  - `voc`: all, exclude (Moon void of course)
  - `waxing`: begin, launch, romance, contract, +2 (phase angle 0–180°)
  - `mercury-rx`: contract, travel, launch, −3
  - `venus-rx`: romance, −3
  - `moon-weak`: all, −2 (Moon in Scorpio or Capricorn)
  - `moon-strong`: all, +1 (Moon in Taurus or Cancer)
  - `moon-dark`: all, −2 (Moon within 8.5° of the Sun)
  - `moon-benefic`: all, +2 (Moon applying, within 6°, by trine or sextile to Venus or Jupiter)
  - `moon-malefic`: all, −2 (Moon applying, within 6°, by conjunction, square or opposition to Mars or Saturn)
  - `asc-fixed`: move, contract, +1
  - `asc-cardinal`: begin, launch, travel, +1
  - `key-free`: all, +1 (key planet not retrograde and more than 8.5° from the Sun; key planets are begin Sun, contract Mercury, romance Venus, travel Mercury, move Moon, launch Jupiter)

- [ ] **Step 1: Write the failing tests**
  - `test('mercury retrograde counts against contracts only')`: at `2026-03-05T12:00:00Z` in Melbourne, `scoreSlot('contract', …).reasons` includes `mercury-rx`; `scoreSlot('romance', …)` does not.
  - `test('no window overlaps a void-of-course Moon')`: compare `electionalWindows('begin', melbourne, new Date('2026-12-08'))` against `voidPeriods` over the same span.
  - `test('windows are well-formed')`: at most 5, each `end > start`, each has non-empty reasons, sorted by score descending.
  - `test('location problems are explained')`: the tool with `location: null` and no birth place throws `/Choose a location/`; `lat: 70` throws `/below 66°/`.
- [ ] **Step 2: Run** `node --import tsx --test tests/electional.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.** Score two-hour slots. Merge adjacent slots that have the same score and the same reason ids into one window. In the tool result, each window is a row: local time range (in the place’s tz) as the label, the score as the value, and the reasons joined as the note. Add a block listing the full rule table so the scoring is transparent. Inputs: `['intention', 'location']`.
- [ ] **Step 4: Run** the test and `npm test`. Expected: PASS.
- [ ] **Step 5: Commit** `git commit -m "feat: electional finder with a visible rule table"`

### Task 7: Retire the “not built yet” paths

**Files:**
- Modify: `tests/astro.test.ts`, `app/tools/[slug]/page.tsx`, `components/Directory.tsx`, `app/about/page.tsx`, `README.md`

**Interfaces:**
- Consumes: `IMPLEMENTATIONS` (all tasks).

- [ ] **Step 1: Write the failing test.** In `tests/astro.test.ts`, add `test('every catalogue tool is implemented')`: `tools.every((t) => IMPLEMENTATIONS[t.slug])`.
- [ ] **Step 2: Run** `npm test`. Expected: PASS (Tasks 3–6 are complete). A FAIL names the missing slugs; finish those tasks first.
- [ ] **Step 3: Clean up.**
  - Remove `plannedReason` and the not-built card (keep `notFound()` for unknown slugs).
  - Hide the “Also show the tools we haven’t built yet” checkbox when none are planned.
  - Replace the About page’s “What we haven’t built” section with the data sources (JPL Horizons; Witte/Sieggrün elements).
  - In the README, update the “Still not built” section, the tool counts (200/200) and the data-refresh instructions (`node scripts/fetch-smallbodies.mjs`).
- [ ] **Step 4: Run** `npm test && npm run typecheck && npm run build`. Expected: all pass; the build reports 208 static pages.
- [ ] **Step 5: Commit** `git commit -m "chore: all 200 tools live; remove planned-tool paths"`
