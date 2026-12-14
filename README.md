# Written in the Stars — v0.3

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

**Built upon: all 200 tools now work** (v0.1 had 10)
- *Your birth chart* (45/45): every planet sign, angles, chart ruler, dominance scores, element/modality/polarity balance, aspects, patterns (grand trine, T-square, yod, kite…), chart shape, dignities (domicile → face, with Egyptian terms), sect, dispositors, receptions, house system comparison, sidereal.
- *Timing* (40/40): transits and a 90-day transit calendar, solar/lunar/planet returns, progressions, solar arc, annual and monthly profections, zodiacal releasing (with loosing of the bond and peaks), firdaria, moon phases and calendar, void-of-course Moon, retrogrades with shadows, stations, ingresses, eclipses (and those that hit your chart), Saturn/Jupiter cycles, mid-life transits, planetary hours, and an electional finder that scores the next 30 days against a visible rule table.
- *Love & compatibility* (25/25): synastry, composite, Davison, house overlays, themed compatibility checks, nodal and vertex synastry, progressed synastry, composite transits, Juno compatibility, Chiron synastry.
- *Special points* (30/30): mean and true nodes and Lilith, Vertex, East Point, fixed stars and royal stars, Galactic Centre, prenatal syzygy, 17 asteroids, centaurs and dwarf planets (Chiron to Makemake), Chiron return.
- *Lots* (20/20), *Harmonics & midpoints* (20/20, including the eight Uranian points), *Numerology* (20/20).

**Calculation**
- Positions on the true ecliptic of date (v0.1 used the J2000 ecliptic — about 0.1° off for 1991 births).
- Houses: Whole Sign, Placidus, Porphyry, Equal. Obliquity from the date rather than a constant.

## Small bodies and Uranian points

- **Asteroids, centaurs and dwarf planets** start from JPL Horizons state vectors (one every 25 years, 1900–2100) committed in `lib/smallbodies/states.ts`, and are carried to the date with Astronomy Engine's `GravitySimulator`. Tested against Horizons at seven dates: worst error 0.017°. Outside 1900–2100 the pages say so.
- **Uranian points** are solved from the Witte/Sieggrün Kepler elements in the Swiss Ephemeris `seorbel.txt` (`lib/uranian.ts`). Tested against Swiss Ephemeris output: worst error 0.010°.
- To refresh the data (dev only; the app never goes online for it):
  ```
  node scripts/fetch-smallbodies.mjs        # JPL Horizons → states.ts + test fixture
  node scripts/fetch-uranian-reference.mjs  # astro.com swetest → test fixture
  ```

## Known limitations

- Timezones before ~1970 depend on the browser’s tz database; the form shows the offset it used and lets you override it.
- Placidus is unavailable above ~66° latitude; the chart falls back to Whole Sign. The electional finder also needs a place below 66°.
- Small bodies are only available for 1900–2100.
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
lib/smallbodies/     asteroid and dwarf-planet positions (Horizons data + gravity simulator)
lib/uranian.ts       Uranian hypothetical points
lib/electional.ts    electional rule table and scoring
scripts/             dev-only data refresh scripts
lib/tools/           one module per category; a tool is live if it has an implementation
tests/               fixture tests
```
