/** Pythagorean and Chaldean numerology. */

const MASTER = [11, 22, 33];

export function digitsSum(n: number) {
  return [...String(Math.abs(n))].reduce((a, d) => a + Number(d), 0);
}

/** Reduce to a single digit, keeping master numbers unless told otherwise. */
export function reduce(n: number, keepMaster = true): number {
  while (n > 9 && !(keepMaster && MASTER.includes(n))) n = digitsSum(n);
  return n;
}

/** The compound number before the last reduction, e.g. 13 → 4 is reported as 13/4. */
export function reduceWithCompound(n: number, keepMaster = true) {
  let prev = n;
  while (n > 9 && !(keepMaster && MASTER.includes(n))) {
    prev = n;
    n = digitsSum(n);
  }
  return { value: n, compound: prev !== n ? prev : null };
}

export const KARMIC_DEBT = [13, 14, 16, 19];
export const KARMIC_DEBT_MEANING: Record<number, string> = {
  13: 'Hard work and patience after past shortcuts. Steady effort pays off.',
  14: 'Moderation and commitment after past excess. Freedom with self-control.',
  16: 'Humility and rebuilding after the fall of ego. Sudden change clears the ground.',
  19: 'Independence balanced with asking for help. Standing on your own without isolating.',
};

export function parseDate(date: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!m) throw Error('Add a birth date first.');
  return { year: +m[1], month: +m[2], day: +m[3] };
}

/** Life path: reduce month, day and year separately, then together. */
export function lifePath(date: string) {
  const { year, month, day } = parseDate(date);
  const total = reduce(month) + reduce(day) + reduce(digitsSum(year));
  return reduceWithCompound(total);
}

export const birthdayNumber = (date: string) => reduceWithCompound(parseDate(date).day);

export function personalYear(date: string, year: number) {
  const { month, day } = parseDate(date);
  return reduce(reduce(month) + reduce(day) + reduce(digitsSum(year)), false);
}
export const personalMonth = (date: string, year: number, month: number) => reduce(personalYear(date, year) + month, false);
export const personalDay = (date: string, y: number, m: number, d: number) => reduce(personalMonth(date, y, m) + reduce(d), false);
export const universalYear = (year: number) => reduce(digitsSum(year), false);
export const universalMonth = (year: number, month: number) => reduce(universalYear(year) + month, false);

// ---------------------------------------------------------------------------
// Names
// ---------------------------------------------------------------------------

const PYTH: Record<string, number> = {};
'abcdefghijklmnopqrstuvwxyz'.split('').forEach((c, i) => (PYTH[c] = (i % 9) + 1));

const CHALDEAN: Record<string, number> = {
  a: 1, i: 1, j: 1, q: 1, y: 1, b: 2, k: 2, r: 2, c: 3, g: 3, l: 3, s: 3,
  d: 4, m: 4, t: 4, e: 5, h: 5, n: 5, x: 5, u: 6, v: 6, w: 6, o: 7, z: 7, f: 8, p: 8,
};

const clean = (name: string) => name.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z]/g, '');

/**
 * Y counts as a vowel when there is no other vowel beside it (as in "Lynn" or "Bryan"),
 * the most common Pythagorean convention.
 */
function isVowel(word: string, i: number) {
  const c = word[i];
  if ('aeiou'.includes(c)) return true;
  if (c !== 'y') return false;
  const prev = word[i - 1] ?? '';
  const next = word[i + 1] ?? '';
  return !'aeiou'.includes(prev) && !'aeiou'.includes(next);
}

function letters(name: string) {
  const words = name.trim().split(/\s+/).map(clean).filter(Boolean);
  if (!words.length) throw Error('Add your full birth name (the name on your birth certificate).');
  return words.flatMap((w) => [...w].map((c, i) => ({ c, vowel: isVowel(w, i), value: PYTH[c] })));
}

export function expressionNumber(name: string) {
  return reduceWithCompound(letters(name).reduce((a, l) => a + l.value, 0));
}
export function soulUrgeNumber(name: string) {
  return reduceWithCompound(letters(name).filter((l) => l.vowel).reduce((a, l) => a + l.value, 0));
}
export function personalityNumber(name: string) {
  return reduceWithCompound(letters(name).filter((l) => !l.vowel).reduce((a, l) => a + l.value, 0));
}
export function maturityNumber(name: string, date: string) {
  return reduceWithCompound(reduce(expressionNumber(name).value) + reduce(lifePath(date).value));
}

/** How often each number 1–9 appears in the name. */
export function letterCounts(name: string) {
  const counts = Array(10).fill(0) as number[];
  for (const l of letters(name)) counts[l.value]++;
  return counts;
}
export const karmicLessons = (name: string) => letterCounts(name).map((n, i) => (i > 0 && n === 0 ? i : 0)).filter(Boolean);
export function hiddenPassion(name: string) {
  const counts = letterCounts(name);
  const max = Math.max(...counts.slice(1));
  return counts.map((n, i) => (i > 0 && n === max ? i : 0)).filter(Boolean);
}

/** Balance number: the initials, summed and reduced. */
export function balanceNumber(name: string) {
  const initials = name.trim().split(/\s+/).map(clean).filter(Boolean).map((w) => PYTH[w[0]]);
  return reduce(initials.reduce((a, b) => a + b, 0), false);
}

export function chaldeanNumber(name: string) {
  const sum = name.trim().split(/\s+/).map(clean).join('').split('').reduce((a, c) => a + (CHALDEAN[c] ?? 0), 0);
  if (!sum) throw Error('Add the name you’re known by.');
  return { compound: sum, value: reduce(sum, false) };
}

// ---------------------------------------------------------------------------
// Pinnacles and challenges
// ---------------------------------------------------------------------------

export function pinnacles(date: string) {
  const { year, month, day } = parseDate(date);
  const m = reduce(month, false), d = reduce(day, false), y = reduce(digitsSum(year), false);
  const lp = reduce(lifePath(date).value, false);
  const firstEnd = 36 - lp;
  const p = [reduce(m + d), reduce(d + y), 0, reduce(m + y)];
  p[2] = reduce(reduce(p[0], false) + reduce(p[1], false));
  const c = [Math.abs(m - d), Math.abs(d - y), 0, Math.abs(m - y)];
  c[2] = Math.abs(c[0] - c[1]);
  const ages = [`birth – ${firstEnd}`, `${firstEnd + 1} – ${firstEnd + 9}`, `${firstEnd + 10} – ${firstEnd + 18}`, `${firstEnd + 19} onwards`];
  return { pinnacles: p, challenges: c, ages };
}

export const CHALLENGE_MEANING: Record<number, string> = {
  0: 'The choice challenge: no single obstacle, so you must decide which lessons to take on.',
  1: 'Standing up for yourself without steamrolling others.',
  2: 'Sensitivity — learning not to take everything personally.',
  3: 'Expressing yourself instead of holding back or scattering.',
  4: 'Discipline and patience with slow, steady work.',
  5: 'Handling freedom wisely; change without chaos.',
  6: 'Responsibility without perfectionism or control.',
  7: 'Trust — in others, in yourself, in something larger.',
  8: 'A healthy relationship with money, power and ambition.',
};

export function nameCompatibility(a: number, b: number) {
  const groups = [[1, 5, 7], [2, 4, 8], [3, 6, 9]];
  const ra = reduce(a, false), rb = reduce(b, false);
  if (ra === rb) return { score: 'Mirror', note: 'You share a number: instant recognition, and the same blind spots.' };
  if (groups.some((g) => g.includes(ra) && g.includes(rb))) return { score: 'Natural', note: 'Your numbers belong to the same family. Easy understanding, shared rhythm.' };
  return { score: 'Complementary', note: 'Different rhythms. You can teach each other a lot — with patience.' };
}
