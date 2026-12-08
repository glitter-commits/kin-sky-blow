# v0.3 — The last 28 tools (design)

## Goal
Make all 200 catalogue entries live. v0.2 shipped 172; the remaining 28 are blocked on data the offline engine lacks, or on product decisions.

## Scope
1. **17 small bodies** — positions plus a point page each: `chiron` (2060), `ceres` (1), `pallas-athena` (2), `juno` (3), `vesta` (4), `psyche` (16), `eros` (433), `asteroid-lilith` (1181), `amor` (1221), `aphrodite` (1388), `karma` (3811), `pholus` (5145), `nessus` (7066), `eris` (136199), `sedna` (90377), `haumea` (136108), `makemake` (136472). Also `chiron-return` (18 tools).
2. **2 compatibility tools** that need small bodies: `juno-compatibility`, `chiron-synastry`.
3. **7 Uranian hypothetical points**: `cupido`, `hades`, `zeus`, `kronos`, `apollon`, `admetos`, `vulkanus-and-poseidon` (one page, both points).
4. **`electional-astrology-finder`** — ranks moments in the next 30 days for a chosen intention, with its reasons shown.

## Decisions
- **No runtime network.** All orbital data is committed to the repo. Fetching happens once, in a dev script.
- **Small bodies** are numerically integrated with astronomy-engine’s `GravitySimulator` (Sun-centred, planetary perturbations), starting from JPL Horizons heliocentric J2000 equatorial state vectors. Epochs are 1 January of 1900, 1925 … 2100 (9 epochs), and each integration starts from the nearest one. Geocentric apparent longitude uses one light-time iteration, converted to the true ecliptic of date like the planets in v0.2.
- **Supported range for small bodies: 1900-01-01 to 2100-12-31.** Outside it, tools throw: “Asteroid positions are available for 1900–2100.”
- **Accuracy target:** small bodies within **0.05°** (3′) of the Horizons geocentric ecliptic-of-date longitude. Uranian points within **0.05°** of Swiss Ephemeris.
- **Uranian points** use Witte/Sieggrün Kepler elements as published in Swiss Ephemeris `seorbel.txt` (epoch and equinox J1900; numbers only, cited; no code copied). They are geocentric, on the ecliptic of date.
- **Electional finder**: choose an intention (`begin`, `contract`, `romance`, `travel`, `move`, `launch`) and a location. It scores two-hour slots over the next 30 days using a fixed, visible rule table, and shows the top 5 windows with every rule that fired. Void-of-course Moon slots are excluded outright.
- **Copy:** each new point gets a `PLANET` entry in `lib/meaning.ts` (`theme`, `asks`, `short`) in the existing voice: second person, British spelling, reflective rather than predictive.
- **Performance:** any single tool run should take under 1.5 s in Node on the test fixture.
