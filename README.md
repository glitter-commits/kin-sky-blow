# Written in the Stars — v0.2

Free astrology and numerology tools that explain themselves in plain English. No signup, no paywall, and nothing about you leaves your device.

## Run it

Needs Node.js 22.

```bash
npm install
npm test          # fixture tests (independent reference values)
npm run typecheck
npm run dev       # http://localhost:3000
npm run build && npm start   # production
```

## What changed since v0.1

**More human**
- Every tool now answers in sentences: a one-line headline, a plain-English lead, then the detail. Signs, planets, houses, aspects, moon phases and numbers all have written interpretations (`lib/meaning.ts`).
- No more latitude, longitude or UTC offset to type. Pick your birthplace from a built-in atlas of ~150 cities (works offline) or search worldwide (Open-Meteo, free, no key). The historical timezone and daylight saving are looked up automatically from the browser’s IANA database, with a manual override for awkward pre-1970 cases.
- “I don’t know my birth time” is a first-class option: tools that still work run, and the ones that need a time say why.
- Enter your details once; they’re saved on this device and every tool reuses them. “Forget my details” clears them.
- A real **Today** page: the Moon’s phase and sign, void-of-course warnings, the current sky, and — if you’ve saved your chart — your tightest transits, personal day and year, and lord of the year.
- A proper chart wheel (zodiac ring, houses, angles, aspect lines, bi-wheels for transits and synastry), dials, aspect grids and bar charts.
- A Learn page (planets, signs, houses, aspects, elements, FAQ), About/privacy page, accessible forms, keyboard-navigable place search, mobile tab bar.

**Built upon: 172 of 200 tools now work** (v0.1 had 10)
- *Your birth chart* (45/45): every planet sign, angles, chart ruler, dominance scores, element/modality/polarity balance, aspects, patterns (grand trine, T-square, yod, kite…), chart shape, dignities (domicile → face, with Egyptian terms), sect, dispositors, receptions, house system comparison, sidereal.
- *Timing* (39/40): transits and a 90-day transit calendar, solar/lunar/planet returns, progressions, solar arc, annual and monthly profections, zodiacal releasing (with loosing of the bond and peaks), firdaria, moon phases and calendar, void-of-course Moon, retrogrades with shadows, stations, ingresses, eclipses (and those that hit your chart), Saturn/Jupiter cycles, mid-life transits, planetary hours.
- *Love & compatibility* (23/25): synastry, composite, Davison, house overlays, themed compatibility checks, nodal and vertex synastry, progressed synastry, composite transits.
- *Special points* (12/30): mean and true nodes and Lilith, Vertex, East Point, fixed stars and royal stars, Galactic Centre, prenatal syzygy.
- *Lots* (20/20), *Harmonics & midpoints* (13/20), *Numerology* (20/20).

**Calculation**
- Positions on the true ecliptic of date (v0.1 used the J2000 ecliptic — about 0.1° off for 1991 births).
- Houses: Whole Sign, Placidus, Porphyry, Equal. Obliquity from the date rather than a constant.

## Still not built (28)

Asteroids and dwarf planets (Chiron, Ceres, Pallas, Juno, Vesta, Eros, Eris, Sedna…) need orbital elements that Astronomy Engine doesn’t ship. The Uranian hypothetical points and an electional finder are also pending. These pages say so honestly rather than show unverified numbers.

## Known limitations

- Timezones before ~1970 depend on the browser’s tz database; the form shows the offset it used and lets you override it.
- Placidus is unavailable above ~66° latitude; the chart falls back to Whole Sign.
- Some traditions disagree (lot formulas, orbs, zodiacal releasing year length). Each tool states the convention it used.
- Interpretations are a starting point for reflection, written by us; astrology is not a validated predictive science.

## Layout

```
app/                 pages (Today, Tools, tool pages, Learn, About, Readings)
components/          Calculator, BirthFields, PlaceField, ResultView, Wheel/Dial, Today, Directory
data/tools.ts        the 200-entry catalogue (name, category, description)
lib/astro.ts         positions, houses, nodes, Lilith, Vertex, aspects, time searches
lib/time.ts          timezone conversion via Intl
lib/places.ts        offline atlas + worldwide geocoding
lib/meaning.ts       the interpretive text
lib/numerology.ts    Pythagorean and Chaldean numerology
lib/tools/           one module per category; a tool is live if it has an implementation
tests/               fixture tests
```
