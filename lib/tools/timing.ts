import {
  A, ascOf, aspectsAcross, bodyLon, bodySpeed, chartAt, crossings, DAY, DEG, formatLon, houseOf, ingresses, MAJOR,
  meanNode, moonPhaseAngle, illumination, nextPhases, norm, phaseIndex, everydayPhase, PHASES, PHASE_GLYPHS, PLANETS,
  RAD, separation, signedDiff, signIndex, signOf, SIGNS, stations, type Chart, type Place, type Planet, type Point, point,
  planets, aspectsWithin, isRetro,
} from '../astro';
import { BIRTH_PHASE, capitalise, HOUSE, ordinal, PHASE_MEANING, PLANET, RULERS, SIGN } from '../meaning';
import { ageAt, formatDate, formatDay, formatWhen, localToUtc } from '../time';
import { chartOf, natalPoints, placementRow, retro, targetDate, timeWarning, wheelOf } from './helpers';
import type { Result, Row, ToolImpl, Values } from './types';
import { checkPlace, electionalWindows, INTENTIONS, RULES } from '../electional';

const YEAR = 365.2422 * DAY;

const viewerTz = () => {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { return 'UTC'; }
};
const tzOf = (v: Values) => v.location?.tz ?? v.birth.place?.tz ?? viewerTz();

// ---------------------------------------------------------------------------
// Transits
// ---------------------------------------------------------------------------

const TRANSIT_FEEL: Record<string, string> = {
  Sun: 'a day or two of spotlight',
  Mercury: 'a few days of conversations and thinking about it',
  Venus: 'a few days of warmth, pleasure or relationship focus',
  Mars: 'a burst of energy, drive — or friction — for a few days',
  Jupiter: 'a season of growth, opportunity and optimism',
  Saturn: 'a long stretch of testing, structure and maturing',
  Uranus: 'a period of surprises, awakening and change',
  Neptune: 'a slow fog of inspiration, sensitivity and uncertainty',
  Pluto: 'a deep, slow transformation — what’s outworn is cleared out',
};

export function transitLine(t: string, n: string, type: string) {
  const verb: Record<string, string> = { Conjunction: 'meets', Sextile: 'opens a door for', Square: 'puts pressure on', Trine: 'smooths the way for', Opposition: 'confronts' };
  return `${t} ${verb[type] ?? 'touches'} your ${PLANET[n]?.short ?? n}: ${TRANSIT_FEEL[t] ?? ''}.`;
}

const TRANSIT_ORB: Record<string, number> = { Sun: 1.5, Mercury: 1.5, Venus: 1.5, Mars: 1.5, Jupiter: 2, Saturn: 2, Uranus: 2, Neptune: 2, Pluto: 2 };

/** Exact dates (within a window) when a moving planet makes an aspect to a fixed degree. */
function exactNear(p: Planet, target: number, around: Date, windowDays: number) {
  const step = p === 'Sun' || p === 'Mercury' || p === 'Venus' ? 0.5 : p === 'Mars' ? 1 : 2;
  return crossings((t) => bodyLon(p, new Date(t)), target, +around - windowDays * DAY, +around + windowDays * DAY, step);
}

function currentTransits(v: Values): Result {
  const c = chartOf(v);
  const now = targetDate(v);
  const sky = planets(now).filter((p) => p.key !== 'Moon');
  const natal = natalPoints(c);
  const found = sky.flatMap((tp) => aspectsAcross([tp], natal, { maxOrb: TRANSIT_ORB[tp.key] }));
  const slow = ['Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];
  found.sort((a, b) => (slow.indexOf(b.a.key) - slow.indexOf(a.a.key)) || a.orb - b.orb);
  const rows: Row[] = found.map((x) => {
    const target = x.b.lon + (signedDiff(x.a.lon, x.b.lon) >= 0 ? x.type.angle : -x.type.angle);
    const exact = exactNear(x.a.key as Planet, target, now, slow.includes(x.a.key) ? 120 : 10);
    const next = exact.find((d) => +d > +now - 2 * DAY) ?? exact[exact.length - 1];
    return {
      glyph: x.type.symbol,
      label: `${x.a.glyph} ${x.a.key}${retro(x.a)} ${x.type.name.toLowerCase()} natal ${x.b.name}`,
      value: `${x.orb.toFixed(1)}°${next ? ` · exact ${formatDate(next)}` : ''}`,
      note: transitLine(x.a.key, x.b.key, x.type.name),
      tone: x.type.nature,
    };
  });
  return {
    headline: rows.length ? `${rows.length} transits are active for you.` : 'A quiet sky for you right now.',
    lead: `The planets on ${formatDate(now)}, compared with your birth chart. Slow planets first — they matter most.`,
    blocks: [
      wheelOf(c, { outer: sky, outerLabel: 'Sky now', innerLabel: 'You' }),
      { kind: 'rows', title: 'Active transits', rows: rows.length ? rows : [{ label: 'Nothing close', value: '', note: 'No transiting planet is within orb of your chart. A breather.' }] },
    ],
    notes: ['Orbs: 2° for Jupiter to Pluto, 1.5° for faster planets. The Moon is left out — it touches everything within a month.'],
  };
}

function transitCalendar(v: Values): Result {
  const c = chartOf(v);
  const start = targetDate(v);
  const days = 90;
  const natal = natalPoints(c);
  const moving: Planet[] = ['Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];
  const events: { when: Date; row: Row }[] = [];
  for (const p of moving) {
    const lons = Array.from({ length: days + 1 }, (_, i) => bodyLon(p, new Date(+start + i * DAY)));
    for (const n of natal) for (const asp of MAJOR) for (const sign of asp.angle === 0 || asp.angle === 180 ? [1] : [1, -1]) {
      const target = norm(n.lon + sign * asp.angle);
      for (let i = 0; i < days; i++) {
        const a = signedDiff(lons[i], target), b = signedDiff(lons[i + 1], target);
        if (a !== 0 && Math.sign(a) !== Math.sign(b) && Math.abs(a - b) < 30) {
          const when = new Date(+start + (i + a / (a - b)) * DAY);
          events.push({
            when,
            row: {
              glyph: asp.symbol, label: `${formatDay(when, c.birth.place?.tz)} · ${p} ${asp.name.toLowerCase()} ${n.name}`,
              value: isRetro(point(p, lons[i], bodySpeed(p, when))) ? 'retrograde pass' : '',
              note: transitLine(p, n.key, asp.name), tone: asp.nature,
            },
          });
        }
      }
    }
  }
  events.sort((a, b) => +a.when - +b.when);
  return {
    headline: `${events.length} exact transits in the next ${days} days.`,
    lead: 'Each line is the day a planet makes an exact aspect to your chart. Effects build in the days before and fade after.',
    blocks: [{ kind: 'rows', rows: events.map((e) => e.row) }],
  };
}

function transitGrid(v: Values): Result {
  const c = chartOf(v);
  const now = targetDate(v);
  const sky = planets(now);
  const natal = natalPoints(c);
  const cells = sky.map((t) => natal.map((n) => aspectsAcross([t], [n], { maxOrb: 3 })[0]?.type.symbol ?? null));
  const tones = sky.map((t) => natal.map((n) => aspectsAcross([t], [n], { maxOrb: 3 })[0]?.type.nature ?? null));
  return { headline: 'Today’s sky against your chart.', lead: `Rows are the planets on ${formatDate(now)}; columns are your natal points. 3° orb.`, blocks: [{ kind: 'grid', rows: sky, cols: natal, cells, tones }] };
}

// ---------------------------------------------------------------------------
// Returns
// ---------------------------------------------------------------------------

function returnChartBlocks(when: Date, place: Place, v: Values, natal: Chart) {
  const rc = chartAt(when, place, v.system, { date: '', time: '', timeKnown: true, place });
  return {
    rc,
    blocks: [
      wheelOf(rc),
      { kind: 'rows' as const, title: 'Return chart', rows: [...rc.planets].map((p) => placementRow(rc, p)) },
      {
        kind: 'rows' as const, title: 'Angles of the year',
        rows: [
          { label: 'Rising sign', value: formatLon(rc.asc), note: `The tone of the period: ${SIGN[signOf(rc.asc)].style}.` },
          { label: 'Midheaven', value: formatLon(rc.mc) },
          { label: 'Return Sun’s house', value: `${ordinal(houseOf(rc.planets[0].lon, rc.cusps))} house`, note: `Focus: ${HOUSE[houseOf(rc.planets[0].lon, rc.cusps) - 1].area}.` },
          { label: 'Return Moon’s house', value: `${ordinal(houseOf(rc.planets[1].lon, rc.cusps))} house`, note: 'Where your feelings are invested.' },
        ],
      },
    ],
    natal,
  };
}

function solarReturn(v: Values): Result {
  const c = chartOf(v);
  const year = v.year;
  if (!Number.isInteger(year) || year < 1800 || year > 2200) throw Error('Choose a year between 1800 and 2200.');
  const sun = c.planets[0].lon;
  const approx = Date.UTC(year, Number(c.birth.date.slice(5, 7)) - 1, Number(c.birth.date.slice(8, 10)));
  const hit = crossings((t) => bodyLon('Sun', new Date(t)), sun, approx - 4 * DAY, approx + 4 * DAY, 0.5)[0];
  if (!hit) throw Error('Couldn’t find the solar return for that year.');
  const place = v.location ?? c.birth.place!;
  const { blocks } = returnChartBlocks(hit, place, v, c);
  return {
    headline: `Your ${year} solar return: ${formatWhen(hit, place.tz, true)}.`,
    lead: `The exact moment the Sun returns to ${formatLon(sun)}, cast for ${place.name || 'your chosen place'}. Read it as the weather report for your year from birthday to birthday.`,
    blocks,
    notes: ['Many astrologers cast the return for where you are on your birthday — set “Where you’ll be” to relocate it.'],
  };
}

function lunarReturn(v: Values): Result {
  const c = chartOf(v);
  const from = targetDate(v);
  const moon = c.planets[1].lon;
  const hits = crossings((t) => bodyLon('Moon', new Date(t)), moon, +from, +from + 60 * DAY, 0.25).slice(0, 2);
  const place = v.location ?? c.birth.place!;
  const { blocks } = returnChartBlocks(hits[0], place, v, c);
  return {
    headline: `Next lunar return: ${formatWhen(hits[0], place.tz)}.`,
    lead: `About every 27⅓ days the Moon comes back to where it was when you were born (${formatLon(moon)}). The chart for that moment sets the emotional tone for the month.`,
    blocks: [...blocks, { kind: 'rows', title: 'The one after', rows: [{ label: 'Following return', value: formatWhen(hits[1], place.tz) }] }],
    notes: timeWarning(c),
  };
}

function planetReturn(p: Planet): ToolImpl {
  const step: Record<string, number> = { Mercury: 1, Venus: 1, Mars: 2, Jupiter: 5, Saturn: 8 };
  const span: Record<string, number> = { Mercury: 3, Venus: 3, Mars: 6, Jupiter: 90, Saturn: 95 };
  return {
    inputs: ['birth'],
    run(v) {
      const c = chartOf(v);
      const natal = c.planets.find((x) => x.key === p)!.lon;
      const now = new Date();
      const long = span[p] > 10;
      const start = long ? +c.when + 30 * DAY : +now - 30 * DAY;
      const end = long ? +c.when + span[p] * YEAR : +now + span[p] * YEAR;
      const hits = crossings((t) => bodyLon(p, new Date(t)), natal, start, end, step[p]);
      // Group retrograde triple passes into one "return".
      const groups: Date[][] = [];
      for (const h of hits) {
        const g = groups[groups.length - 1];
        if (g && +h - +g[g.length - 1] < 300 * DAY) g.push(h); else groups.push([h]);
      }
      const rows: Row[] = groups.map((g, i) => ({
        label: long ? `${ordinal(i + 1)} return · age ${ageAt(c.when, g[0])}` : formatDate(g[0]),
        value: g.map((d) => formatDate(d)).join(' · '),
        note: g.length > 1 ? `${g.length} exact passes (retrograde loop).` : undefined,
        tone: +g[g.length - 1] < +now ? 'minor' : 'neutral',
      }));
      const next = groups.find((g) => +g[g.length - 1] >= +now);
      const meaning: Record<string, string> = {
        Mercury: 'A fresh cycle of thinking, learning and communicating. Good time to start a course or a journal.',
        Venus: 'A renewal of what you love and value. Relationships, money and pleasure reset.',
        Mars: 'A new two-year cycle of drive and ambition. What will you fight for next?',
        Jupiter: 'Every 12 years: a season of growth, faith and new horizons. Doors open; say yes.',
        Saturn: 'About every 29½ years: a coming-of-age. Structures are tested; you grow up (again).',
      };
      return {
        headline: next ? `Your next ${p} return: ${formatDate(next[0])}.` : `${p} returns`,
        lead: meaning[p],
        blocks: [{ kind: 'rows', title: `${p} back at ${formatLon(natal)}`, rows }],
      };
    },
  };
}

function nodalReturn(v: Values): Result {
  const c = chartOf(v);
  const nn = meanNode(c.when);
  const hits = crossings((t) => meanNode(new Date(t)), nn, +c.when + 100 * DAY, +c.when + 95 * YEAR, 15);
  const now = new Date();
  return {
    headline: `Nodal returns about every 18.6 years.`,
    lead: 'When the Moon’s nodes come back to their birth position, life tends to realign with your sense of direction. Ages roughly 18–19, 37, 56, 74 and 93.',
    blocks: [{
      kind: 'rows',
      rows: hits.map((h) => ({ label: `Age ${ageAt(c.when, h)}`, value: formatDate(h), tone: +h < +now ? 'minor' : 'neutral' })),
    }, {
      kind: 'rows', title: 'Nodal oppositions (half-cycles)',
      rows: crossings((t) => meanNode(new Date(t)), nn + 180, +c.when, +c.when + 95 * YEAR, 15).map((h) => ({ label: `Age ${ageAt(c.when, h)}`, value: formatDate(h), note: 'A turning point: the pull between comfort and growth flips.' })),
    }],
  };
}

// ---------------------------------------------------------------------------
// Progressions and directions
// ---------------------------------------------------------------------------

/** Secondary progression: one day after birth for each year of life. */
function progressedMoment(c: Chart, at: Date) {
  const years = (+at - +c.when) / YEAR;
  return { when: new Date(+c.when + years * DAY), years };
}

function progressedChart(c: Chart, at: Date) {
  const { when, years } = progressedMoment(c, at);
  const pl = planets(when);
  const arc = signedDiff(pl[0].lon, c.planets[0].lon) + (years > 180 ? 0 : 0);
  // Angles by solar arc in longitude, Ascendant derived from the progressed MC at the birthplace.
  const mc = norm(c.mc + arc);
  const ramc = norm(Math.atan2(Math.sin(mc * RAD) * Math.cos(c.eps * RAD), Math.cos(mc * RAD)) * DEG);
  const asc = c.timeKnown && c.birth.place ? ascOf(ramc, c.eps, c.birth.place.lat) : null;
  return { when, years, planets: pl, mc, asc, arc };
}

function progressions(v: Values): Result {
  const c = chartOf(v);
  const at = targetDate(v);
  const p = progressedChart(c, at);
  const rows: Row[] = p.planets.map((x, i) => {
    const natal = c.planets[i];
    const changed = signOf(x.lon) !== signOf(natal.lon);
    return { glyph: x.glyph, label: x.name, value: formatLon(x.lon) + retro(x), note: changed ? `Moved from ${signOf(natal.lon)} into ${signOf(x.lon)} — this part of you has matured into a new style.` : undefined };
  });
  if (c.timeKnown) {
    rows.push({ label: 'Progressed Midheaven', value: formatLon(p.mc) });
    if (p.asc != null) rows.push({ label: 'Progressed Ascendant', value: formatLon(p.asc) });
  }
  const aspects = aspectsAcross(p.planets.filter((x) => !['Uranus', 'Neptune', 'Pluto'].includes(x.key)), natalPoints(c), { maxOrb: 1 });
  return {
    headline: `You’re ${p.years.toFixed(1)} years along: your progressed Sun is in ${signOf(p.planets[0].lon)}.`,
    lead: 'Secondary progressions move each planet one day for each year of life — your inner, slow-unfolding story.',
    blocks: [
      { kind: 'rows', title: `Progressed to ${formatDate(at)}`, rows },
      { kind: 'rows', title: 'Progressed aspects to your birth chart (1° orb)', rows: aspects.length ? aspects.map((x) => ({ glyph: x.type.symbol, label: `Progressed ${x.a.name} ${x.type.name.toLowerCase()} natal ${x.b.name}`, value: `${x.orb.toFixed(2)}°`, tone: x.type.nature })) : [{ label: 'None within 1°', value: '' }] },
    ],
    notes: ['Day-for-a-year progressions. Angles progressed by solar arc in longitude.'],
  };
}

function progressedMoon(v: Values): Result {
  const c = chartOf(v);
  const at = targetDate(v);
  const { when } = progressedMoment(c, at);
  const moon = bodyLon('Moon', when);
  // Each progressed day is a year; find when the progressed Moon entered and leaves this sign.
  const ing = ingresses('Moon', new Date(+when - 4 * DAY), new Date(+when + 4 * DAY));
  const toLife = (d: Date) => new Date(+c.when + ((+d - +c.when) / DAY) * YEAR);
  const before = ing.filter((x) => +x.when <= +when).pop();
  const after = ing.find((x) => +x.when > +when);
  const sign = signOf(moon);
  const house = c.timeKnown ? houseOf(moon, c.cusps) : null;
  return {
    headline: `Your progressed Moon is in ${sign}.`,
    lead: `The progressed Moon moves about one sign every two and a half years. It’s the clearest signal of what you emotionally need in this chapter of life.`,
    blocks: [
      { kind: 'text', title: `${sign}: ${SIGN[sign].tagline}`, body: [`Right now your needs lean ${SIGN[sign].style}. ${SIGN[sign].gifts}`, house ? `It’s moving through your ${ordinal(house)} house — ${HOUSE[house - 1].area} — so that’s where your heart is focused.` : ''].filter(Boolean) },
      {
        kind: 'rows', title: 'Chapter dates',
        rows: [
          ...(before ? [{ label: `Entered ${before.sign}`, value: formatDate(toLife(before.when)) }] : []),
          ...(after ? [{ label: `Moves into ${after.sign}`, value: formatDate(toLife(after.when)) }] : []),
          { label: 'Position', value: formatLon(moon) },
        ],
      },
    ],
    notes: timeWarning(c),
  };
}

function progressedSun(v: Values): Result {
  const c = chartOf(v);
  const at = targetDate(v);
  const { when } = progressedMoment(c, at);
  const sun = bodyLon('Sun', when);
  const ing = ingresses('Sun', c.when, new Date(+c.when + 100 * DAY));
  return {
    headline: `Your progressed Sun is in ${signOf(sun)}.`,
    lead: 'Your progressed Sun changes sign roughly every 30 years. Each change marks a big shift in identity and what feels worth doing.',
    blocks: [{
      kind: 'rows', title: 'Sign changes across your life',
      rows: [{ label: 'Born', value: signOf(c.planets[0].lon) }, ...ing.map((x) => {
        const life = new Date(+c.when + ((+x.when - +c.when) / DAY) * YEAR);
        return { label: `Age ${ageAt(c.when, life)} (${life.getUTCFullYear()})`, value: `into ${x.sign}`, note: `Your sense of self takes on ${x.sign}’s qualities: ${SIGN[x.sign].style}.` };
      })],
    }],
  };
}

function progressedPhase(v: Values): Result {
  const c = chartOf(v);
  const at = targetDate(v);
  const { when } = progressedMoment(c, at);
  const angle = moonPhaseAngle(when);
  const idx = phaseIndex(angle);
  // When does the next phase begin? Scan progressed days forward.
  const next = crossings((t) => moonPhaseAngle(new Date(t)), ((idx + 1) % 8) * 45, +when, +when + 6 * DAY, 0.25)[0];
  const life = next ? new Date(+c.when + ((+next - +c.when) / DAY) * YEAR) : null;
  return {
    headline: `You’re in a progressed ${PHASES[idx]} phase.`,
    lead: 'The progressed Sun–Moon cycle takes about 30 years. Each of its eight phases lasts around three and a half.',
    blocks: [
      { kind: 'text', title: `${PHASE_GLYPHS[idx]} ${PHASES[idx]}`, body: [PHASE_MEANING[PHASES[idx]]] },
      { kind: 'rows', rows: [{ label: 'Progressed angle', value: `${angle.toFixed(1)}°` }, ...(life ? [{ label: `${PHASES[(idx + 1) % 8]} begins`, value: `${formatDate(life)} (age ${ageAt(c.when, life)})` }] : [])] },
    ],
  };
}

function solarArc(v: Values): Result {
  const c = chartOf(v);
  const at = targetDate(v);
  const p = progressedChart(c, at);
  const arc = norm(p.arc);
  const natal = natalPoints(c);
  const directed = natal.map((x) => point(x.key, x.lon + arc));
  const hits = aspectsAcross(directed, natal, { maxOrb: 1 }).filter((x) => x.a.key !== x.b.key);
  return {
    headline: `Solar arc: ${arc.toFixed(2)}°.`,
    lead: 'Solar arc directions move every point in your chart forward by the same amount — about a degree a year. When a directed point lands on a natal one, expect a milestone.',
    blocks: [
      { kind: 'rows', title: 'Directed positions', rows: directed.map((x) => ({ glyph: x.glyph, label: x.name, value: formatLon(x.lon) })) },
      { kind: 'rows', title: 'Within 1° (≈ within a year of exact)', rows: hits.length ? hits.map((x) => ({ glyph: x.type.symbol, label: `SA ${x.a.name} ${x.type.name.toLowerCase()} ${x.b.name}`, value: `${x.orb.toFixed(2)}°`, note: `Roughly ${Math.round(x.orb * 12)} months from exact.`, tone: x.type.nature })) : [{ label: 'None right now', value: '' }] },
    ],
  };
}

// ---------------------------------------------------------------------------
// Hellenistic time-lords
// ---------------------------------------------------------------------------

function annualProfections(v: Values): Result {
  const c = chartOf(v);
  if (!c.timeKnown) throw Error('Profections start from the rising sign, so they need a birth time.');
  const at = targetDate(v);
  const age = ageAt(c.when, at);
  const sign = SIGNS[(signIndex(c.asc) + age) % 12];
  const house = (age % 12) + 1;
  const lord = RULERS[sign].traditional;
  const lp = c.planets.find((p) => p.key === lord)!;
  return {
    headline: `Age ${age}: a ${ordinal(house)}-house year, ruled by ${lord}.`,
    lead: `Each birthday the focus moves one house around your chart. This year it lands on ${sign} — ${HOUSE[house - 1].area}.`,
    blocks: [
      { kind: 'text', title: `${lord} is your lord of the year`, body: [`${capitalise(PLANET[lord].theme)}. Watch ${lord}’s transits closely this year — they’ll be felt more than usual.`, `In your birth chart ${lord} sits at ${formatLon(lp.lon)} in your ${ordinal(houseOf(lp.lon, c.cusps))} house, so ${HOUSE[houseOf(lp.lon, c.cusps) - 1].area} is pulled into the story too.`] },
      {
        kind: 'rows', title: 'The years around you',
        rows: Array.from({ length: 12 }, (_, i) => {
          const a = age - 2 + i;
          if (a < 0) return null;
          const s = SIGNS[(signIndex(c.asc) + a) % 12];
          return { label: `Age ${a}${a === age ? ' (now)' : ''}`, value: `${ordinal((a % 12) + 1)} house · ${s} · ${RULERS[s].traditional}`, tone: a === age ? 'easy' : undefined } as Row;
        }).filter(Boolean) as Row[],
      },
    ],
  };
}

function monthlyProfections(v: Values): Result {
  const c = chartOf(v);
  if (!c.timeKnown) throw Error('Profections need a birth time.');
  const at = targetDate(v);
  const age = ageAt(c.when, at);
  const birthday = new Date(c.when);
  birthday.setUTCFullYear(c.when.getUTCFullYear() + age);
  const rows: Row[] = Array.from({ length: 12 }, (_, m) => {
    const start = new Date(+birthday + (m * YEAR) / 12);
    const s = SIGNS[(signIndex(c.asc) + age + m) % 12];
    const current = +at >= +start && +at < +start + YEAR / 12;
    return { label: `From ${formatDate(start)}`, value: `${s} · ${RULERS[s].traditional}`, note: current ? `This month: ${HOUSE[(age + m) % 12].area}.` : undefined, tone: current ? 'easy' : undefined };
  });
  return { headline: 'Your year, month by month.', lead: 'Monthly profections move one sign every ~30 days from your birthday, giving each month its own ruler.', blocks: [{ kind: 'rows', rows }] };
}

const ZR_YEARS = [15, 8, 20, 25, 19, 20, 8, 15, 12, 27, 30, 12];
const ZR_DAY = 360 / 360; // 1 unit = one "day" in a 360-day year

function lots(c: Chart) {
  const sun = c.planets[0].lon, moon = c.planets[1].lon;
  const fortune = norm(c.isDay ? c.asc + moon - sun : c.asc + sun - moon);
  const spirit = norm(c.isDay ? c.asc + sun - moon : c.asc + moon - sun);
  return { fortune, spirit };
}

function zodiacalReleasing(v: Values): Result {
  const c = chartOf(v);
  if (!c.timeKnown) throw Error('Zodiacal releasing starts from the Lot of Spirit, which needs a birth time.');
  const { fortune, spirit } = lots(c);
  const at = targetDate(v);
  const unit = 360 * DAY * ZR_DAY / 360; // one day in 360-day years
  const start = signIndex(spirit);
  const fortuneSign = signIndex(fortune);
  const peak = (s: number) => {
    const d = (s - fortuneSign + 12) % 12;
    return d === 0 ? 'Peak (1st from Fortune)' : d === 9 ? 'Major peak (10th from Fortune)' : d === 3 ? 'Peak (4th from Fortune)' : d === 6 ? 'Peak (7th from Fortune)' : '';
  };
  const l1: { sign: number; start: number; end: number }[] = [];
  let t = +c.when;
  for (let i = 0; t < +c.when + 100 * 365.25 * DAY; i++) {
    const s = (start + i) % 12;
    const len = ZR_YEARS[s] * 360 * unit;
    l1.push({ sign: s, start: t, end: t + len });
    t += len;
  }
  const cur = l1.find((p) => +at >= p.start && +at < p.end) ?? l1[0];
  // Level 2 within the current L1, with the loosing of the bond.
  const l2: { sign: number; start: number; end: number; lb: boolean }[] = [];
  let s2 = cur.sign, t2 = cur.start, count = 0, loosed = false;
  while (t2 < cur.end) {
    const len = ZR_YEARS[s2] * 30 * unit;
    l2.push({ sign: s2, start: t2, end: Math.min(t2 + len, cur.end), lb: loosed && count === 12 });
    t2 += len; count++;
    s2 = (s2 + 1) % 12;
    if (count === 12 && !loosed) { s2 = (cur.sign + 6) % 12; loosed = true; }
  }
  return {
    headline: `You’re in a ${SIGNS[cur.sign]} chapter (level 1).`,
    lead: 'Zodiacal releasing from the Lot of Spirit maps the big chapters of career and purpose. Peak periods (angular to Fortune) tend to be when things happen publicly.',
    blocks: [
      {
        kind: 'rows', title: 'Level 1 — life chapters',
        rows: l1.map((p) => ({ label: `${SIGNS[p.sign]} · ${RULERS[SIGNS[p.sign]].traditional}`, value: `${formatDate(new Date(p.start))} → ${formatDate(new Date(p.end))}`, note: [peak(p.sign), p === cur ? 'You are here.' : ''].filter(Boolean).join(' · ') || undefined, tone: p === cur ? 'easy' : undefined })),
      },
      {
        kind: 'rows', title: `Level 2 — sub-periods of ${SIGNS[cur.sign]}`,
        rows: l2.map((p) => ({ label: `${SIGNS[p.sign]} · ${RULERS[SIGNS[p.sign]].traditional}`, value: `${formatDate(new Date(p.start))} → ${formatDate(new Date(p.end))}`, note: [p.lb ? 'Loosing of the bond: a sudden change of direction.' : '', peak(p.sign), +at >= p.start && +at < p.end ? 'You are here.' : ''].filter(Boolean).join(' · ') || undefined, tone: +at >= p.start && +at < p.end ? 'easy' : undefined })),
      },
    ],
    notes: [`Lot of Spirit at ${formatLon(spirit)}, Fortune at ${formatLon(fortune)}. Uses Valens’ 360-day years at every level; some astrologers use calendar years for level 1.`],
  };
}

function firdaria(v: Values): Result {
  const c = chartOf(v);
  if (!c.timeKnown) throw Error('Firdaria depend on day or night birth, which needs a birth time.');
  const day: [string, number][] = [['Sun', 10], ['Venus', 8], ['Mercury', 13], ['Moon', 9], ['Saturn', 11], ['Jupiter', 12], ['Mars', 7], ['North Node', 3], ['South Node', 2]];
  const night: [string, number][] = [['Moon', 9], ['Saturn', 11], ['Jupiter', 12], ['Mars', 7], ['Sun', 10], ['Venus', 8], ['Mercury', 13], ['North Node', 3], ['South Node', 2]];
  const seq = c.isDay ? day : night;
  const chaldean = ['Saturn', 'Jupiter', 'Mars', 'Sun', 'Venus', 'Mercury', 'Moon'];
  const at = targetDate(v);
  const rows: Row[] = [];
  let t = +c.when;
  let current = '';
  for (let cycle = 0; cycle < 2; cycle++) for (const [lord, years] of seq) {
    const end = t + years * 365.25 * DAY;
    const now = +at >= t && +at < end;
    let sub = '';
    if (now && !lord.includes('Node')) {
      const len = (end - t) / 7;
      const i0 = chaldean.indexOf(lord);
      const k = Math.floor((+at - t) / len);
      sub = chaldean[(i0 + k) % 7];
      current = `${lord}–${sub}`;
    }
    rows.push({ label: `${lord}`, value: `${formatDate(new Date(t))} → ${formatDate(new Date(end))}`, note: now ? `You are here${sub ? `: ${lord} period, ${sub} sub-period.` : '.'}` : undefined, tone: now ? 'easy' : undefined });
    t = end;
    if (t > +c.when + 100 * 365.25 * DAY) break;
  }
  return {
    headline: current ? `You’re in a ${current} firdaria.` : 'Your firdaria.',
    lead: `A Persian system of planetary periods (${c.isDay ? 'day' : 'night'} sequence). Each planet takes charge for a set number of years, with seven sub-periods.`,
    blocks: [{ kind: 'rows', rows }],
    notes: ['Nodal periods placed at the end of the sequence for both day and night births (one common convention).'],
  };
}

// ---------------------------------------------------------------------------
// The Moon
// ---------------------------------------------------------------------------

export function moonToday(at: Date) {
  const angle = moonPhaseAngle(at);
  const idx = everydayPhase(angle);
  const moon = bodyLon('Moon', at);
  return { angle, idx, name: PHASES[idx], glyph: PHASE_GLYPHS[idx], illum: illumination(at), moon, sign: signOf(moon) };
}

function moonPhase(v: Values): Result {
  const at = targetDate(v);
  const m = moonToday(at);
  const next = nextPhases(at, 4);
  const tz = tzOf(v);
  return {
    headline: `${m.glyph} ${m.name}, ${Math.round(m.illum * 100)}% lit, in ${m.sign}.`,
    lead: PHASE_MEANING[m.name],
    blocks: [
      { kind: 'text', title: `Moon in ${m.sign}`, body: [`Moods lean ${SIGN[m.sign].style}. ${SIGN[m.sign].gifts}`] },
      { kind: 'rows', title: 'Coming up', rows: next.map((p) => ({ glyph: p.glyph, label: p.name, value: `${formatWhen(p.when, tz)} · ${signOf(p.lon)}` })) },
    ],
    notes: [`Times shown in ${tz}.`],
  };
}

function birthPhase(v: Values): Result {
  const c = chartOf(v);
  const angle = moonPhaseAngle(c.when);
  const idx = phaseIndex(angle);
  return {
    headline: `You were born under a ${PHASES[idx]}.`,
    lead: BIRTH_PHASE[PHASES[idx]],
    blocks: [{ kind: 'rows', rows: [{ label: 'Sun–Moon angle', value: `${angle.toFixed(1)}°` }, { label: 'Moon lit', value: `${Math.round(illumination(c.when) * 100)}%` }] }],
    notes: ['Uses Dane Rudhyar’s eight 45° phases, which start at the exact new moon.', ...timeWarning(c)],
  };
}

function lunarCalendar(v: Values): Result {
  const at = targetDate(v);
  const tz = tzOf(v);
  const phases = nextPhases(at, 13);
  return {
    headline: 'The next three months of moons.',
    lead: 'New moons for beginning, full moons for culmination. The sign tells you the flavour.',
    blocks: [{ kind: 'rows', rows: phases.map((p) => ({ glyph: p.glyph, label: p.name, value: `${formatWhen(p.when, tz)} · ${formatLon(p.lon)}`, note: p.name === 'New Moon' || p.name === 'Full Moon' ? `${p.name} in ${signOf(p.lon)}: ${SIGN[signOf(p.lon)].keywords.slice(0, 3).join(', ')}.` : undefined })) }],
    notes: [`Times shown in ${tz}.`],
  };
}

export function voidPeriods(start: Date, days: number) {
  const step = 2 / 24; // two hours
  const n = Math.ceil(days / step);
  const times = Array.from({ length: n + 1 }, (_, i) => +start + i * step * DAY);
  const moon = times.map((t) => bodyLon('Moon', new Date(t)));
  const others: Planet[] = ['Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];
  const plon = others.map((p) => times.map((t, i) => (i % 6 === 0 || i === n ? bodyLon(p, new Date(t)) : NaN)));
  // Fill slow planets by interpolation (they barely move in 12 hours).
  for (const arr of plon) for (let i = 0; i <= n; i++) if (Number.isNaN(arr[i])) {
    const a = Math.floor(i / 6) * 6, b = Math.min(a + 6, n);
    arr[i] = norm(arr[a] + (signedDiff(arr[b], arr[a]) * (i - a)) / (b - a));
  }
  const aspectTimes: number[] = [];
  for (const arr of plon) for (const angle of [0, 60, 90, 120, 180, 240, 270, 300]) {
    for (let i = 0; i < n; i++) {
      const f0 = signedDiff(moon[i] - arr[i], angle), f1 = signedDiff(moon[i + 1] - arr[i + 1], angle);
      if (f0 !== 0 && Math.sign(f0) !== Math.sign(f1) && Math.abs(f0 - f1) < 30) aspectTimes.push(times[i] + (f0 / (f0 - f1)) * (times[i + 1] - times[i]));
    }
  }
  aspectTimes.sort((a, b) => a - b);
  const ing = ingresses('Moon', start, new Date(+start + days * DAY));
  return ing.map((x) => {
    const last = aspectTimes.filter((t) => t < +x.when).pop();
    return { from: last ? new Date(last) : null, to: x.when, sign: x.sign };
  }).filter((x) => x.from && +x.to - +x.from! > 60_000);
}

function voidOfCourse(v: Values): Result {
  const at = targetDate(v);
  const tz = tzOf(v);
  const list = voidPeriods(at, 10);
  return {
    headline: 'Void-of-course Moon, next ten days.',
    lead: 'Between the Moon’s last major aspect in a sign and its move into the next, things tend to drift. Traditional advice: don’t start anything important — rest, tidy, reflect.',
    blocks: [{ kind: 'rows', rows: list.map((x) => ({ label: `${formatWhen(x.from!, tz)} → ${formatWhen(x.to, tz)}`, value: `${Math.round((+x.to - +x.from!) / 3600000)} h`, note: `Ends as the Moon enters ${x.sign}.` })) }],
    notes: [`Times shown in ${tz}. Aspects to all planets Sun–Pluto; ±10 minutes.`],
  };
}

// ---------------------------------------------------------------------------
// Retrogrades, stations, ingresses
// ---------------------------------------------------------------------------

const MOVERS: Planet[] = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];

function retrogrades(v: Values): Result {
  const at = targetDate(v);
  const rows: Row[] = MOVERS.map((p) => {
    const sp = bodySpeed(p, at);
    const next = stations(p, at, new Date(+at + 400 * DAY))[0];
    return {
      label: `${p}`, value: sp < 0 ? '℞ Retrograde' : 'Direct',
      note: next ? `Turns ${next.turns} ${formatDate(next.when)} at ${formatLon(next.lon)}.` : undefined,
      tone: sp < 0 ? 'hard' : 'easy',
    };
  });
  const r = MOVERS.filter((p) => bodySpeed(p, at) < 0);
  return {
    headline: r.length ? `${r.length} planet${r.length > 1 ? 's are' : ' is'} retrograde.` : 'Every planet is direct.',
    lead: 'Retrograde planets appear to move backwards from Earth. Their themes ask for review: re-, re-, re-.',
    blocks: [{ kind: 'rows', rows }],
  };
}

function retroPeriods(p: Planet, from: Date, to: Date) {
  const st = stations(p, new Date(+from - 60 * DAY), to);
  const out: { start: Date; end: Date; startLon: number; endLon: number }[] = [];
  for (let i = 0; i < st.length; i++) if (st[i].turns === 'retrograde' && st[i + 1]) out.push({ start: st[i].when, end: st[i + 1].when, startLon: st[i].lon, endLon: st[i + 1].lon });
  return out.filter((x) => +x.end >= +from);
}

function mercuryCalendar(v: Values): Result {
  const year = v.year;
  const periods = retroPeriods('Mercury', new Date(Date.UTC(year, 0, 1)), new Date(Date.UTC(year + 1, 0, 15))).filter((x) => x.start.getUTCFullYear() === year);
  return {
    headline: `Mercury retrograde ${year}: ${periods.length} times.`,
    lead: 'Mercury goes retrograde three or four times a year for about three weeks. Classic advice: back things up, double-check plans, reconnect rather than launch.',
    blocks: [{ kind: 'rows', rows: periods.map((x) => ({ label: `${formatDate(x.start)} → ${formatDate(x.end)}`, value: `${formatLon(x.startLon)} → ${formatLon(x.endLon)}`, note: `Reviewing ${signOf(x.startLon)}${signOf(x.startLon) !== signOf(x.endLon) ? ` and ${signOf(x.endLon)}` : ''} themes: ${SIGN[signOf(x.startLon)].keywords.slice(0, 3).join(', ')}.` })) }],
  };
}

function shadows(v: Values): Result {
  const at = targetDate(v);
  const rows: Row[] = [];
  for (const p of ['Mercury', 'Venus', 'Mars'] as Planet[]) {
    const per = retroPeriods(p, at, new Date(+at + 800 * DAY))[0];
    if (!per) continue;
    const pre = crossings((t) => bodyLon(p, new Date(t)), per.endLon, +per.start - 120 * DAY, +per.start - DAY, 1).pop();
    const post = crossings((t) => bodyLon(p, new Date(t)), per.startLon, +per.end + DAY, +per.end + 160 * DAY, 1)[0];
    rows.push({ label: `${p} pre-shadow`, value: pre ? formatDate(pre) : '—', note: `${p} first crosses ${formatLon(per.endLon)}, the degree it will retreat to.` });
    rows.push({ label: `${p} retrograde`, value: `${formatDate(per.start)} → ${formatDate(per.end)}`, note: `${formatLon(per.startLon)} back to ${formatLon(per.endLon)}.`, tone: 'hard' });
    rows.push({ label: `${p} post-shadow ends`, value: post ? formatDate(post) : '—', note: `${p} clears ${formatLon(per.startLon)} and moves on to new ground.` });
  }
  return { headline: 'Retrograde shadows.', lead: 'The shadow is the stretch of zodiac a planet will cover three times. Themes start to stir in the pre-shadow and settle by the end of the post-shadow.', blocks: [{ kind: 'rows', rows }] };
}

function allStations(v: Values): Result {
  const at = targetDate(v);
  const list = MOVERS.flatMap((p) => stations(p, at, new Date(+at + 365 * DAY)).map((s) => ({ p, ...s }))).sort((a, b) => +a.when - +b.when);
  return {
    headline: `${list.length} planetary stations in the next year.`,
    lead: 'A station is when a planet stands still before changing direction. Its themes are at their most intense around those days.',
    blocks: [{ kind: 'rows', rows: list.map((s) => ({ label: `${formatDate(s.when)} · ${s.p} stations ${s.turns}`, value: formatLon(s.lon), tone: s.turns === 'retrograde' ? 'hard' : 'easy' })) }],
  };
}

function allIngresses(v: Values): Result {
  const at = targetDate(v);
  const list = (['Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'] as Planet[])
    .flatMap((p) => ingresses(p, at, new Date(+at + 365 * DAY)).map((x) => ({ p, ...x }))).sort((a, b) => +a.when - +b.when);
  const tz = tzOf(v);
  return {
    headline: `${list.length} sign changes in the next twelve months.`,
    lead: 'When a planet changes sign, the collective mood around its theme shifts. Slow-planet ingresses are the big ones.',
    blocks: [{ kind: 'rows', rows: list.map((x) => ({ label: `${formatWhen(x.when, tz)}`, value: `${x.p} → ${x.sign}${x.retro ? ' (retrograde)' : ''}`, note: ['Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'].includes(x.p) ? `A long-term shift: ${PLANET[x.p].short} takes on ${x.sign}’s style for months or years.` : undefined, tone: ['Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'].includes(x.p) ? 'easy' : undefined })) }],
  };
}

// ---------------------------------------------------------------------------
// Eclipses
// ---------------------------------------------------------------------------

export function eclipses(from: Date, count: number) {
  const out: { when: Date; kind: string; solar: boolean; lon: number }[] = [];
  let s = A.SearchGlobalSolarEclipse(from);
  let l = A.SearchLunarEclipse(from);
  while (out.length < count) {
    if (+s.peak.date <= +l.peak.date) {
      out.push({ when: s.peak.date, kind: `${capitalise(s.kind)} solar eclipse`, solar: true, lon: bodyLon('Sun', s.peak.date) });
      s = A.NextGlobalSolarEclipse(s.peak);
    } else {
      out.push({ when: l.peak.date, kind: `${capitalise(l.kind)} lunar eclipse`, solar: false, lon: bodyLon('Moon', l.peak.date) });
      l = A.NextLunarEclipse(l.peak);
    }
  }
  return out;
}

function eclipseCalendar(solar: boolean): ToolImpl {
  return {
    inputs: ['date'],
    run(v) {
      const at = targetDate(v);
      const list = eclipses(at, 16).filter((e) => e.solar === solar).slice(0, 8);
      const tz = tzOf(v);
      return {
        headline: `The next ${list.length} ${solar ? 'solar' : 'lunar'} eclipses.`,
        lead: solar
          ? 'Solar eclipses are supercharged new moons: sudden beginnings, often ones you didn’t plan.'
          : 'Lunar eclipses are supercharged full moons: endings, revelations, emotional turning points.',
        blocks: [{ kind: 'rows', rows: list.map((e) => ({ label: formatWhen(e.when, tz, true), value: `${e.kind} · ${formatLon(e.lon)}`, note: `${signOf(e.lon)} themes: ${SIGN[signOf(e.lon)].keywords.slice(0, 3).join(', ')}.` })) }],
        notes: ['Times are the moment of greatest eclipse. Visibility depends on where you are.'],
      };
    },
  };
}

function personalEclipses(v: Values): Result {
  const c = chartOf(v);
  const at = targetDate(v);
  const list = eclipses(new Date(+at - 365 * DAY), 14);
  const natal = natalPoints(c);
  const rows: Row[] = [];
  for (const e of list) for (const n of natal) {
    const d = separation(e.lon, n.lon);
    if (d <= 3 || Math.abs(d - 180) <= 3) rows.push({
      label: `${formatDate(e.when)} · ${e.kind}`, value: `${d <= 3 ? 'conjunct' : 'opposite'} ${n.name} (${(d <= 3 ? d : Math.abs(d - 180)).toFixed(1)}°)`,
      note: `Spotlight on ${PLANET[n.key]?.short ?? n.name}. ${e.solar ? 'Something begins here.' : 'Something comes to a head here.'}`, tone: +e.when < +at ? 'minor' : 'neutral',
    });
  }
  return {
    headline: rows.length ? `${rows.length} eclipse hits on your chart.` : 'No eclipses land on your chart soon.',
    lead: 'Eclipses within 3° of a planet or angle in your chart tend to mark turning points in that area of life — for six months either side.',
    blocks: [{ kind: 'rows', rows: rows.length ? rows : [{ label: 'Clear', value: '', note: 'The eclipses of the past year and the next two years miss your key points.' }] }],
  };
}

// ---------------------------------------------------------------------------
// Life cycles
// ---------------------------------------------------------------------------

function cycle(p: Planet, angles: number[], title: string, lead: string, years = 95): ToolImpl {
  const step: Record<string, number> = { Jupiter: 4, Saturn: 6, Uranus: 10, Neptune: 10, Pluto: 10 };
  const names: Record<number, string> = { 0: 'Return (conjunction)', 90: 'Waxing square', 180: 'Opposition', 270: 'Waning square' };
  const meaning: Record<number, string> = {
    0: 'A new cycle begins.', 90: 'Crisis in action: push through.', 180: 'Culmination and awareness: see where you stand.', 270: 'Crisis in consciousness: let go of what no longer fits.',
  };
  return {
    inputs: ['birth'],
    run(v) {
      const c = chartOf(v);
      const natal = c.planets.find((x) => x.key === p)!.lon;
      const now = new Date();
      const rows: Row[] = [];
      for (const ang of angles) {
        const hits = crossings((t) => bodyLon(p, new Date(t)), natal + ang, +c.when + 30 * DAY, +c.when + years * YEAR, step[p]);
        const groups: Date[][] = [];
        for (const h of hits) {
          const g = groups[groups.length - 1];
          if (g && +h - +g[g.length - 1] < 400 * DAY) g.push(h); else groups.push([h]);
        }
        for (const g of groups) rows.push({ label: `Age ${ageAt(c.when, g[0])} · ${names[ang]}`, value: g.map((d) => formatDate(d)).join(' · '), note: meaning[ang], tone: +g[g.length - 1] < +now ? 'minor' : 'neutral' });
      }
      rows.sort((a, b) => Number(a.label.split(' ')[1]) - Number(b.label.split(' ')[1]));
      const next = rows.find((r) => r.tone === 'neutral');
      return { headline: next ? `${title}: next at age ${next.label.split(' ')[1]}.` : title, lead, blocks: [{ kind: 'rows', rows }], notes: ['Several dates in one line mean the planet crosses the point more than once because of retrograde motion.'] };
    },
  };
}

// ---------------------------------------------------------------------------
// Planetary hours
// ---------------------------------------------------------------------------

function planetaryHours(v: Values): Result {
  const place = v.location ?? v.birth.place;
  if (!place) throw Error('Choose a location so we can find sunrise and sunset.');
  const date = v.date && /^\d{4}-\d{2}-\d{2}$/.test(v.date) ? v.date : new Date().toLocaleDateString('en-CA', { timeZone: place.tz });
  const midnight = localToUtc(date, '00:00', place.tz).utc;
  const obs = new A.Observer(place.lat, place.lon, 0);
  const rise = A.SearchRiseSet(A.Body.Sun, obs, +1, midnight, 1.2);
  const set = rise && A.SearchRiseSet(A.Body.Sun, obs, -1, rise.date, 1);
  const rise2 = set && A.SearchRiseSet(A.Body.Sun, obs, +1, set.date, 1);
  if (!rise || !set || !rise2) throw Error('The Sun doesn’t rise and set normally here on this date (polar day or night), so planetary hours can’t be drawn.');
  const chaldean = ['Saturn', 'Jupiter', 'Mars', 'Sun', 'Venus', 'Mercury', 'Moon'];
  const weekday = new Date(`${date}T12:00:00Z`).getUTCDay();
  const dayRuler = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'][weekday];
  const dayLen = (+set.date - +rise.date) / 12, nightLen = (+rise2.date - +set.date) / 12;
  const now = Date.now();
  const rows: Row[] = Array.from({ length: 24 }, (_, i) => {
    const start = i < 12 ? +rise.date + i * dayLen : +set.date + (i - 12) * nightLen;
    const end = start + (i < 12 ? dayLen : nightLen);
    const ruler = chaldean[(chaldean.indexOf(dayRuler) + i) % 7];
    const current = now >= start && now < end;
    const fmt = (t: number) => new Date(t).toLocaleTimeString('en-GB', { timeZone: place.tz, hour: 'numeric', minute: '2-digit', hour12: true });
    return { glyph: point(ruler, 0).glyph, label: `${i < 12 ? 'Day' : 'Night'} hour ${(i % 12) + 1}`, value: `${fmt(start)} – ${fmt(end)} · ${ruler}`, note: current ? `Now. Good for: ${HOUR_GOOD[ruler]}.` : undefined, tone: current ? 'easy' : undefined };
  });
  return {
    headline: `${new Date(`${date}T12:00:00Z`).toLocaleDateString('en-GB', { weekday: 'long', timeZone: 'UTC' })} is ruled by ${dayRuler}.`,
    lead: `Planetary hours divide daylight and darkness into twelve unequal “hours” each, ruled in turn by the seven classical planets. ${place.name ? `For ${place.name}.` : ''}`,
    blocks: [{ kind: 'rows', rows }, { kind: 'rows', title: 'What each hour is good for', rows: chaldean.map((p) => ({ glyph: point(p, 0).glyph, label: p, value: '', note: capitalise(HOUR_GOOD[p]) + '.' })) }],
    notes: [`Sunrise ${formatWhen(rise.date, place.tz)}, sunset ${formatWhen(set.date, place.tz)}.`],
  };
}

const HOUR_GOOD: Record<string, string> = {
  Sun: 'leadership, visibility, asking favours of people in charge',
  Moon: 'home, family, travel, anything to do with the public',
  Mars: 'exercise, courage, hard conversations, cutting things off',
  Mercury: 'writing, emails, study, contracts, errands',
  Jupiter: 'growth, generosity, law, teaching, money matters',
  Venus: 'love, beauty, art, socialising, making peace',
  Saturn: 'discipline, long-term planning, boundaries, solitude',
};

// ---------------------------------------------------------------------------

function electional(v: Values): Result {
  const place = checkPlace(v.location ?? v.birth?.place);
  const intention = v.intention ?? 'begin';
  const label = INTENTIONS.find((x) => x.id === intention)!.label;
  const windows = electionalWindows(intention, place, new Date());
  const fmt = (d: Date) => formatWhen(d, place.tz);
  return {
    headline: windows.length ? `Best window for ${label.toLowerCase()}: ${fmt(windows[0].start)}.` : 'No clear windows in the next 30 days.',
    lead: 'Electional astrology picks a moment whose sky suits what you’re starting. Every two-hour slot in the next 30 days is scored against the rules below; times when the Moon is void of course are left out. Use it as one input alongside the practical things — a good-enough time you can actually make beats a perfect one you can’t.',
    blocks: [
      { kind: 'rows', title: `Top windows · ${label}`, rows: windows.length ? windows.map((w) => ({
        label: `${fmt(w.start)} → ${fmt(w.end)}`,
        value: `${w.score > 0 ? '+' : ''}${w.score}`,
        note: w.reasons.map((r) => `${r.text} (${r.weight > 0 ? '+' : ''}${r.weight})`).join(' · '),
        tone: w.score > 0 ? 'easy' : w.score < 0 ? 'hard' : 'neutral',
      })) : [{ label: 'Nothing stood out', value: '', note: 'Try a different intention, or simply avoid void-of-course times.' }] },
      { kind: 'rows', title: 'How slots are scored', rows: RULES.filter((r) => r.appliesTo.includes(intention)).map((r) => ({
        label: r.text, value: r.exclude ? 'excluded' : `${r.weight > 0 ? '+' : ''}${r.weight}`, tone: r.exclude || r.weight < 0 ? 'hard' : 'easy',
      })) },
    ],
    notes: [`Times shown in ${place.tz} for ${place.name}.`, 'A fixed rule table drawn from traditional electional guidance (William Lilly and later authors), simplified. Rules that don’t apply to your intention are left out.'],
  };
}

export const timing: Record<string, ToolImpl> = {
  'electional-astrology-finder': { inputs: ['intention', 'location'], run: electional },
  'current-transits': { inputs: ['birth', 'date'], run: currentTransits },
  'personal-transit-calendar': { inputs: ['birth', 'date'], run: transitCalendar },
  'transit-aspect-grid': { inputs: ['birth', 'date'], run: transitGrid },
  'solar-return': { inputs: ['birth', 'year', 'location'], run: solarReturn },
  'lunar-return': { inputs: ['birth', 'date', 'location'], run: lunarReturn },
  'mercury-return': planetReturn('Mercury'),
  'venus-return': planetReturn('Venus'),
  'mars-return': planetReturn('Mars'),
  'jupiter-return': planetReturn('Jupiter'),
  'saturn-return': planetReturn('Saturn'),
  'nodal-return': { inputs: ['birth'], run: nodalReturn },
  'secondary-progressions': { inputs: ['birth', 'date'], run: progressions },
  'progressed-moon': { inputs: ['birth', 'date'], run: progressedMoon },
  'progressed-sun': { inputs: ['birth', 'date'], run: progressedSun },
  'progressed-lunar-phase': { inputs: ['birth', 'date'], run: progressedPhase },
  'solar-arc-directions': { inputs: ['birth', 'date'], run: solarArc },
  'annual-profections': { inputs: ['birth', 'date'], run: annualProfections },
  'monthly-profections': { inputs: ['birth', 'date'], run: monthlyProfections },
  'zodiacal-releasing': { inputs: ['birth', 'date'], run: zodiacalReleasing },
  firdaria: { inputs: ['birth', 'date'], run: firdaria },
  'moon-phase': { inputs: ['date'], run: moonPhase },
  'moon-phase-at-birth': { inputs: ['birth'], run: birthPhase },
  'lunar-calendar': { inputs: ['date'], run: lunarCalendar },
  'void-of-course-moon': { inputs: ['date'], run: voidOfCourse },
  'planetary-retrogrades': { inputs: ['date'], run: retrogrades },
  'mercury-retrograde-calendar': { inputs: ['year'], run: mercuryCalendar },
  'retrograde-shadow-periods': { inputs: ['date'], run: shadows },
  'planetary-stations': { inputs: ['date'], run: allStations },
  'planetary-ingresses': { inputs: ['date'], run: allIngresses },
  'solar-eclipse-calendar': eclipseCalendar(true),
  'lunar-eclipse-calendar': eclipseCalendar(false),
  'personal-eclipse-activations': { inputs: ['birth', 'date'], run: personalEclipses },
  'saturn-cycle': cycle('Saturn', [0, 90, 180, 270], 'Saturn cycle', 'Saturn checks in about every seven years — at roughly 7, 14, 21, 29, 36, 44 and 58. Each hit is a growing-up moment.'),
  'jupiter-cycle': cycle('Jupiter', [0, 90, 180, 270], 'Jupiter cycle', 'Jupiter’s 12-year cycle: openings at the return, effort at the squares, recognition at the opposition.'),
  'uranus-opposition': cycle('Uranus', [180], 'Uranus opposition', 'Usually around age 40–42: the classic mid-life wake-up. What have you not yet dared to be?'),
  'neptune-square': cycle('Neptune', [90, 270], 'Neptune square', 'Usually around 39–42: old certainties go soft, and you look for what really matters.'),
  'pluto-square': cycle('Pluto', [90, 270], 'Pluto square', 'The age varies by generation (36–45 for many people alive now): a deep confrontation with power and purpose.'),
  'saturn-square': cycle('Saturn', [90, 270], 'Saturn squares', 'Every seven years or so, halfway between returns: a reality check that asks you to adjust and commit.'),
  'planetary-hours': { inputs: ['location', 'date'], run: planetaryHours },
};

export { lots as basicLots, progressedChart };
// Re-exports used elsewhere.
export { aspectsWithin, PLANETS, ordinal };
export type { Point };
