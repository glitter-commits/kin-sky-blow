import * as N from '../numerology';
import { NUMBER, PERSONAL_YEAR } from '../meaning';
import { targetDate } from './helpers';
import type { Result, Row, ToolImpl, Values } from './types';

const fmt = (r: { value: number; compound: number | null }) => (r.compound ? `${r.compound}/${r.value}` : String(r.value));

function numberResult(title: string, r: { value: number; compound: number | null }, lead: string, extra: string[] = []): Result {
  const m = NUMBER[r.value];
  const debt = r.compound && N.KARMIC_DEBT.includes(r.compound) ? [`Karmic debt ${r.compound}: ${N.KARMIC_DEBT_MEANING[r.compound]}`] : [];
  return {
    headline: `Your ${title} is ${r.value}${m ? ` — ${m.title}` : ''}.`,
    lead,
    blocks: [
      { kind: 'number', value: fmt(r), title: m?.title ?? String(r.value), body: m ? `About ${m.gist}.` : undefined },
      ...(m ? [{ kind: 'rows' as const, rows: [{ label: 'At your best', value: '', note: m.light }, { label: 'Watch for', value: '', note: m.shadow }] }] : []),
      ...(extra.length || debt.length ? [{ kind: 'text' as const, body: [...extra, ...debt] }] : []),
    ],
  };
}

const today = (v: Values) => {
  const t = targetDate(v);
  return { y: t.getFullYear(), m: t.getMonth() + 1, d: t.getDate() };
};

function personalCycle(kind: 'year' | 'month' | 'day'): ToolImpl {
  return {
    inputs: ['birthDate', 'date'],
    run(v) {
      const { y, m, d } = today(v);
      const date = v.birth.date;
      const value = kind === 'year' ? N.personalYear(date, y) : kind === 'month' ? N.personalMonth(date, y, m) : N.personalDay(date, y, m, d);
      const rows: Row[] = kind === 'year'
        ? Array.from({ length: 9 }, (_, i) => ({ label: String(y - 1 + i), value: String(N.personalYear(date, y - 1 + i)), note: PERSONAL_YEAR[N.personalYear(date, y - 1 + i)], tone: i === 1 ? 'easy' : undefined }))
        : kind === 'month'
          ? Array.from({ length: 12 }, (_, i) => ({ label: new Date(y, i, 1).toLocaleDateString('en-GB', { month: 'long' }), value: String(N.personalMonth(date, y, i + 1)), tone: i + 1 === m ? 'easy' : undefined }))
          : Array.from({ length: 7 }, (_, i) => { const t = new Date(y, m - 1, d + i); return { label: t.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }), value: String(N.personalDay(date, t.getFullYear(), t.getMonth() + 1, t.getDate())), tone: i === 0 ? 'easy' : undefined } as Row; });
      return {
        headline: `You’re in a personal ${kind} ${value}.`,
        lead: PERSONAL_YEAR[value],
        blocks: [{ kind: 'number', value: String(value), title: NUMBER[value].title, body: `A ${kind} for ${NUMBER[value].gist}.` }, { kind: 'rows', rows }],
        notes: ['Personal cycles run on the calendar year (January to December), the most common convention.'],
      };
    },
  };
}

function universal(kind: 'year' | 'month'): ToolImpl {
  return {
    inputs: ['date'],
    run(v) {
      const { y, m } = today(v);
      const value = kind === 'year' ? N.universalYear(y) : N.universalMonth(y, m);
      return {
        headline: `It’s a universal ${kind} ${value}.`,
        lead: `The collective mood: ${PERSONAL_YEAR[value]}`,
        blocks: [{ kind: 'number', value: String(value), title: NUMBER[value].title }, ...(kind === 'month' ? [{ kind: 'rows' as const, rows: Array.from({ length: 12 }, (_, i) => ({ label: new Date(y, i, 1).toLocaleDateString('en-GB', { month: 'long' }), value: String(N.universalMonth(y, i + 1)), tone: (i + 1 === m ? 'easy' : undefined) as Row['tone'] })) }] : [])],
      };
    },
  };
}

function karmicDebt(v: Values): Result {
  const items: Row[] = [];
  const check = (label: string, r: { compound: number | null }) => {
    if (r.compound && N.KARMIC_DEBT.includes(r.compound)) items.push({ label, value: String(r.compound), note: N.KARMIC_DEBT_MEANING[r.compound] });
  };
  check('Life path', N.lifePath(v.birth.date));
  check('Birthday', N.birthdayNumber(v.birth.date));
  if (v.name.trim()) {
    check('Expression', N.expressionNumber(v.name));
    check('Soul urge', N.soulUrgeNumber(v.name));
    check('Personality', N.personalityNumber(v.name));
  }
  return {
    headline: items.length ? `You carry ${items.length} karmic debt number${items.length > 1 ? 's' : ''}.` : 'No karmic debt numbers.',
    lead: 'Karmic debt numbers (13, 14, 16, 19) appear when a core number reduces from one of them. They point to a lesson that takes extra effort.',
    blocks: [{ kind: 'rows', rows: items.length ? items : [{ label: 'Clear', value: '', note: v.name.trim() ? 'None of your core numbers reduce from 13, 14, 16 or 19.' : 'Add your full birth name to check your name numbers too.' }] }],
  };
}

function karmicLessons(v: Values): Result {
  const missing = N.karmicLessons(v.name);
  const counts = N.letterCounts(v.name);
  return {
    headline: missing.length ? `Your karmic lessons: ${missing.join(', ')}.` : 'No karmic lessons — every number is in your name.',
    lead: 'Numbers missing from your birth name show qualities you’re here to develop.',
    blocks: [
      { kind: 'rows', rows: missing.map((n) => ({ label: String(n), value: NUMBER[n].title, note: `Learning ${NUMBER[n].gist}.` })) },
      { kind: 'bars', title: 'Letters per number', bars: counts.slice(1).map((c, i) => ({ label: String(i + 1), value: c, max: Math.max(...counts) })) },
    ],
  };
}

function hidden(v: Values): Result {
  const nums = N.hiddenPassion(v.name);
  return {
    headline: `Your hidden passion: ${nums.join(' and ')}.`,
    lead: 'The number that appears most in your name: a talent you lean on and keep coming back to.',
    blocks: nums.map((n) => ({ kind: 'number' as const, value: String(n), title: NUMBER[n].title, body: `A deep pull towards ${NUMBER[n].gist}.` })),
  };
}

function pinnacles(challenges: boolean): ToolImpl {
  return {
    inputs: ['birthDate'],
    run(v) {
      const p = N.pinnacles(v.birth.date);
      const list = challenges ? p.challenges : p.pinnacles;
      return {
        headline: challenges ? `Your main challenge is ${p.challenges[2]}.` : `Your pinnacles: ${p.pinnacles.join(', ')}.`,
        lead: challenges
          ? 'Challenge numbers show the obstacles of each life period — what you keep bumping into until you learn it.'
          : 'Pinnacles are four long chapters of life, each with its own opportunity.',
        blocks: [{
          kind: 'rows',
          rows: list.map((n, i) => ({ label: `${['First', 'Second', 'Third', 'Fourth'][i]} (${p.ages[i]})`, value: String(n), note: challenges ? N.CHALLENGE_MEANING[n] : `${NUMBER[n].title}: ${NUMBER[n].gist}.` })),
        }],
        notes: challenges ? ['The third challenge is the main one, and lasts your whole life.'] : [],
      };
    },
  };
}

function chaldean(v: Values): Result {
  const r = N.chaldeanNumber(v.name);
  return {
    headline: `Your Chaldean name number is ${r.compound}/${r.value}.`,
    lead: 'Chaldean numerology is older than the Pythagorean system and uses the name you’re known by, not your birth name. The compound number carries the subtler meaning.',
    blocks: [{ kind: 'number', value: `${r.compound}/${r.value}`, title: NUMBER[r.value].title, body: `About ${NUMBER[r.value].gist}.` }],
    notes: ['Chaldean values: A I J Q Y = 1, B K R = 2, C G L S = 3, D M T = 4, E H N X = 5, U V W = 6, O Z = 7, F P = 8. Nine is not assigned to letters.'],
  };
}

function compat(v: Values): Result {
  const a = N.lifePath(v.birth.date).value, b = N.lifePath(v.partner.date).value;
  const c = N.nameCompatibility(a, b);
  const rows: Row[] = [{ label: 'Your life path', value: String(a), note: NUMBER[a].title }, { label: 'Their life path', value: String(b), note: NUMBER[b].title }];
  if (v.name.trim() && v.partnerName.trim()) {
    const ea = N.expressionNumber(v.name).value, eb = N.expressionNumber(v.partnerName).value;
    rows.push({ label: 'Expression numbers', value: `${ea} & ${eb}`, note: N.nameCompatibility(ea, eb).note });
  }
  return { headline: `${a} and ${b}: ${c.score.toLowerCase()}.`, lead: c.note, blocks: [{ kind: 'rows', rows }] };
}

function complete(v: Values): Result {
  const d = v.birth.date;
  const now = new Date();
  const rows: Row[] = [
    { label: 'Life path', value: fmt(N.lifePath(d)), note: NUMBER[N.lifePath(d).value].title },
    { label: 'Birthday', value: fmt(N.birthdayNumber(d)), note: NUMBER[N.birthdayNumber(d).value].title },
    { label: `Personal year (${now.getFullYear()})`, value: String(N.personalYear(d, now.getFullYear())), note: PERSONAL_YEAR[N.personalYear(d, now.getFullYear())] },
  ];
  if (v.name.trim()) {
    rows.push(
      { label: 'Expression', value: fmt(N.expressionNumber(v.name)), note: NUMBER[N.expressionNumber(v.name).value].title },
      { label: 'Soul urge', value: fmt(N.soulUrgeNumber(v.name)), note: NUMBER[N.soulUrgeNumber(v.name).value].title },
      { label: 'Personality', value: fmt(N.personalityNumber(v.name)), note: NUMBER[N.personalityNumber(v.name).value].title },
      { label: 'Maturity', value: fmt(N.maturityNumber(v.name, d)), note: NUMBER[N.maturityNumber(v.name, d).value].title },
      { label: 'Balance', value: String(N.balanceNumber(v.name)) },
      { label: 'Hidden passion', value: N.hiddenPassion(v.name).join(', ') },
      { label: 'Karmic lessons', value: N.karmicLessons(v.name).join(', ') || 'none' },
    );
  }
  const p = N.pinnacles(d);
  rows.push({ label: 'Pinnacles', value: p.pinnacles.join(' · ') }, { label: 'Challenges', value: p.challenges.join(' · ') });
  return {
    headline: `Life path ${N.lifePath(d).value}${v.name.trim() ? `, expression ${N.expressionNumber(v.name).value}` : ''}.`,
    lead: v.name.trim() ? 'Your full numerology profile on one page.' : 'Add your full birth name to see the name numbers too.',
    blocks: [{ kind: 'rows', rows }],
  };
}

export const numbers: Record<string, ToolImpl> = {
  'life-path-number': { inputs: ['birthDate'], run: (v) => numberResult('life path number', N.lifePath(v.birth.date), 'Your life path comes from your full birth date. It describes the road you’re walking and the lessons on it.') },
  'expression-number': { inputs: ['name'], run: (v) => numberResult('expression number', N.expressionNumber(v.name), 'From every letter of your full birth name: your natural talents and how you express yourself.') },
  'soul-urge-number': { inputs: ['name'], run: (v) => numberResult('soul urge number', N.soulUrgeNumber(v.name), 'From the vowels in your birth name: what your heart really wants.') },
  'personality-number': { inputs: ['name'], run: (v) => numberResult('personality number', N.personalityNumber(v.name), 'From the consonants: the side of you other people see first.') },
  'birthday-number': { inputs: ['birthDate'], run: (v) => numberResult('birthday number', N.birthdayNumber(v.birth.date), 'From the day of the month you were born: a special talent you brought with you.') },
  'maturity-number': { inputs: ['birthDate', 'name'], run: (v) => numberResult('maturity number', N.maturityNumber(v.name, v.birth.date), 'Life path plus expression: who you grow into, usually felt from your late thirties.') },
  'personal-year': personalCycle('year'),
  'personal-month': personalCycle('month'),
  'personal-day': personalCycle('day'),
  'universal-year': universal('year'),
  'universal-month': universal('month'),
  'pinnacle-numbers': pinnacles(false),
  'challenge-numbers': pinnacles(true),
  'karmic-debt-numbers': { inputs: ['birthDate', 'name'], run: karmicDebt },
  'karmic-lesson-numbers': { inputs: ['name'], run: karmicLessons },
  'hidden-passion-number': { inputs: ['name'], run: hidden },
  'balance-number': { inputs: ['name'], run: (v) => numberResult('balance number', { value: N.balanceNumber(v.name), compound: null }, 'From your initials: how you steady yourself when life gets difficult.') },
  'chaldean-numerology': { inputs: ['name'], run: chaldean },
  'numerology-compatibility': { inputs: ['birthDate', 'partner', 'name', 'partnerName'], run: compat },
  'complete-numerology-chart': { inputs: ['birthDate', 'name'], run: complete },
};
