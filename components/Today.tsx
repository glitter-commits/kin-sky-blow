'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { aspectsAcross, castChart, formatLon, ingresses, nextPhases, planets, signOf, type Point } from '../lib/astro';
import { PHASE_MEANING, PERSONAL_YEAR, SIGN, RULERS, HOUSE, ordinal } from '../lib/meaning';
import { personalDay, personalYear } from '../lib/numerology';
import { hasBirth, useProfile } from '../lib/profile';
import { formatWhen, ageAt } from '../lib/time';
import { natalPoints } from '../lib/tools/helpers';
import { moonToday, transitLine, voidPeriods } from '../lib/tools/timing';

const T = '︎';

const MOON_VERB: Record<string, string> = { Conjunction: 'meets', Sextile: 'supports', Square: 'stirs up', Trine: 'soothes', Opposition: 'pulls on' };

function greeting(h: number) {
  if (h < 5) return 'Still up?';
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

type Sky = {
  now: Date;
  moon: ReturnType<typeof moonToday>;
  next: ReturnType<typeof nextPhases>;
  sky: Point[];
  changes: { p: string; sign: string; when: Date }[];
  voc: { from: Date | null; to: Date; sign: string } | undefined;
};

export default function Today() {
  const { profile, ready } = useProfile();
  const [sky, setSky] = useState<Sky | null>(null);

  useEffect(() => {
    const now = new Date();
    const week = new Date(+now + 7 * 86400000);
    const changes = (['Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'] as const)
      .flatMap((p) => ingresses(p, now, week).map((x) => ({ p, sign: x.sign, when: x.when })));
    const voc = voidPeriods(new Date(+now - 2 * 86400000), 4).find((x) => +x.to > +now && x.from && +x.from < +now + 86400000);
    setSky({ now, moon: moonToday(now), next: nextPhases(now, 2), sky: planets(now), changes, voc });
  }, []);

  if (!sky) return <div className="card shimmer" aria-busy="true">Reading the sky…</div>;
  const { now, moon } = sky;
  const newOrFull = sky.next.filter((x) => x.name === 'New Moon' || x.name === 'Full Moon')[0];

  return (
    <>
      <section className="hero card">
        <p className="eyebrow">{now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        <h1>{greeting(now.getHours())}{ready && profile?.name ? `, ${profile.name.split(' ')[0]}` : ''}.</h1>
        <div className="moon-today">
          <span className="moon-glyph" aria-hidden>{moon.glyph}</span>
          <div>
            <p className="big">{moon.name} in {moon.sign}</p>
            <p className="muted">{Math.round(moon.illum * 100)}% lit · {formatLon(moon.moon)}</p>
          </div>
        </div>
        <p>{PHASE_MEANING[moon.name]} With the Moon in {moon.sign}, the mood leans {SIGN[moon.sign].style}.</p>
        {newOrFull && <p className="muted">Next {newOrFull.name.toLowerCase()}: {formatWhen(newOrFull.when)}, in {signOf(newOrFull.lon)}.</p>}
        {sky.voc && sky.voc.from && (
          <p className="notice">
            {+sky.voc.from <= +now
              ? <>The Moon is void of course until {formatWhen(sky.voc.to)}. A good window for rest rather than launches.</>
              : <>Void-of-course Moon from {formatWhen(sky.voc.from)} to {formatWhen(sky.voc.to)}.</>}
          </p>
        )}
      </section>

      {ready && <ForYou profile={profile} sky={sky.sky} now={now} />}

      <section className="card">
        <h2>The sky right now</h2>
        <ul className="sky-list">
          {sky.sky.map((p) => (
            <li key={p.key}>
              <span className="g" aria-hidden>{p.glyph + T}</span>
              <span>{p.key}</span>
              <span className="muted">{formatLon(p.lon)}{(p.speed ?? 0) < 0 ? ' ℞' : ''}</span>
            </li>
          ))}
        </ul>
        {sky.changes.length > 0 && (
          <p className="muted">This week: {sky.changes.map((c) => `${c.p} enters ${c.sign} ${c.when.toLocaleDateString('en-GB', { weekday: 'short' })}`).join(' · ')}.</p>
        )}
        <p><Link href="/tools/planetary-retrogrades">Retrogrades</Link> · <Link href="/tools/lunar-calendar">Moon calendar</Link> · <Link href="/tools/planetary-hours">Planetary hours</Link></p>
      </section>

      <section>
        <h2>Good places to start</h2>
        <div className="tool-grid">
          {[
            ['big-three', 'Your Big Three', 'Sun, Moon and rising, in plain words.'],
            ['natal-birth-chart', 'Your birth chart', 'The full wheel, explained.'],
            ['current-transits', 'What’s happening to me?', 'Today’s planets against your chart.'],
            ['synastry-chart', 'Us', 'Compare two charts.'],
            ['solar-return', 'My year ahead', 'Your birthday chart.'],
            ['life-path-number', 'Life path number', 'Numerology from your birth date.'],
          ].map(([slug, name, desc]) => (
            <Link key={slug} className="tool-card" href={`/tools/${slug}`}><h3>{name}</h3><p>{desc}</p></Link>
          ))}
        </div>
        <p className="center"><Link className="button" href="/tools">See all tools →</Link></p>
      </section>
    </>
  );
}

function ForYou({ profile, sky, now }: { profile: ReturnType<typeof useProfile>['profile']; sky: Point[]; now: Date }) {
  if (!profile || !hasBirth(profile)) {
    return (
      <section className="card invite">
        <h2>Make this page yours</h2>
        <p>Add your birth details once and this page will show what the sky is doing to <em>your</em> chart today. They stay on this device — no account, no email.</p>
        <Link className="button primary" href="/tools/big-three">Add my birth details</Link>
      </section>
    );
  }
  let chart;
  try { chart = castChart(profile.birth, profile.system); } catch { return null; }
  const natal = natalPoints(chart);
  const slow = ['Pluto', 'Neptune', 'Uranus', 'Saturn', 'Jupiter', 'Mars', 'Venus', 'Mercury', 'Sun'];
  const hits = aspectsAcross(sky.filter((p) => p.key !== 'Moon'), natal, { maxOrb: 1.5 })
    .sort((a, b) => slow.indexOf(a.a.key) - slow.indexOf(b.a.key) || a.orb - b.orb)
    .slice(0, 3);
  const moonHit = aspectsAcross(sky.filter((p) => p.key === 'Moon'), natal, { maxOrb: 3 })[0];
  const y = now.getFullYear();
  const py = personalYear(profile.birth.date, y);
  const pd = personalDay(profile.birth.date, y, now.getMonth() + 1, now.getDate());
  const age = ageAt(chart.when, now);
  const profSign = chart.timeKnown ? signOf(chart.asc + age * 30) : null;

  return (
    <section className="card for-you">
      <h2>For you today</h2>
      {hits.length ? (
        <ul className="rows">
          {hits.map((x, i) => (
            <li key={i} className={`tone-${x.type.nature}`}>
              <div className="row-head"><span className="row-label">{x.a.key} {x.type.name.toLowerCase()} your {x.b.name}</span><span className="row-value">{x.orb.toFixed(1)}°</span></div>
              <p className="row-note">{transitLine(x.a.key, x.b.key, x.type.name)}</p>
            </li>
          ))}
        </ul>
      ) : <p>No major transits are tight to your chart today. A quieter day — good for catching up.</p>}
      {moonHit && <p className="muted">Today’s Moon {MOON_VERB[moonHit.type.name] ?? 'touches'} your {moonHit.b.name}: a passing mood, gone in a day.</p>}
      <div className="stats">
        <div><span className="stat">{pd}</span><span className="muted">personal day</span></div>
        <div><span className="stat">{py}</span><span className="muted">personal year</span></div>
        {profSign && <div><span className="stat small">{RULERS[profSign].traditional}</span><span className="muted">lord of your year ({ordinal((age % 12) + 1)} house)</span></div>}
      </div>
      <p className="muted">{PERSONAL_YEAR[py]}{profSign ? ` Your profected year highlights ${HOUSE[age % 12].area}.` : ''}</p>
      <p><Link href="/tools/current-transits">All your transits →</Link> · <Link href="/tools/personal-transit-calendar">Your next 90 days →</Link></p>
    </section>
  );
}
