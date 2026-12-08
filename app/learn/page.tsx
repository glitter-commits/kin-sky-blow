import Link from 'next/link';
import { GLYPHS, SIGN_GLYPHS, SIGNS, ASPECTS, ELEMENTS, MODALITIES } from '../../lib/astro';
import { ASPECT, ELEMENT, HOUSE, MODALITY, ordinal, PLANET, RULERS, SIGN } from '../../lib/meaning';

export const metadata = { title: 'Learn astrology', description: 'A friendly, plain-English guide to signs, planets, houses and aspects.' };

const T = '︎';
const PLANETS = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'NorthNode', 'Asc', 'MC'];
const PNAME: Record<string, string> = { NorthNode: 'North Node', Asc: 'Ascendant (rising sign)', MC: 'Midheaven' };

export default function Learn() {
  return (
    <>
      <section className="intro">
        <p className="eyebrow">✦ Learn</p>
        <h1>How to read a birth chart</h1>
        <p className="lead">A chart is a map of the sky at the moment you were born. Read it like a sentence: <strong>planets</strong> are the <em>what</em>, <strong>signs</strong> are the <em>how</em>, <strong>houses</strong> are the <em>where</em>, and <strong>aspects</strong> are the conversations between them.</p>
        <nav className="chips" aria-label="On this page">
          {['Start here', 'Planets', 'Signs', 'Houses', 'Aspects', 'Elements', 'Questions'].map((x) => <a key={x} href={`#${x.toLowerCase().replace(' ', '-')}`}>{x}</a>)}
        </nav>
      </section>

      <section id="start-here" className="card">
        <h2>Start here: five steps</h2>
        <ol className="steps">
          <li><strong>Find your Big Three.</strong> Sun (who you’re becoming), Moon (what you need) and rising sign (how you show up). <Link href="/tools/big-three">Get yours →</Link></li>
          <li><strong>Notice what’s crowded.</strong> A sign or house with several planets is a theme you’ll live a lot. <Link href="/tools/stellium-detector">Check for stelliums →</Link></li>
          <li><strong>Find the chart ruler.</strong> The planet that rules your rising sign steers the whole story. <Link href="/tools/chart-ruler">Find it →</Link></li>
          <li><strong>Read the tightest aspects.</strong> The closer the orb, the louder the conversation. <Link href="/tools/natal-aspects">See yours →</Link></li>
          <li><strong>Then look at timing.</strong> Transits and progressions show how the chart unfolds. <Link href="/tools/current-transits">What’s happening now →</Link></li>
        </ol>
        <p className="muted">Try writing one sentence per planet: “My <em>Venus</em> (how I love) is in <em>Scorpio</em> (intensely, loyally) in the <em>7th house</em> (in close partnerships).”</p>
      </section>

      <section id="planets">
        <h2>The planets: the <em>what</em></h2>
        <div className="learn-grid">
          {PLANETS.map((p) => (
            <article key={p} className="card">
              <h3><span className="g" aria-hidden>{GLYPHS[p] + T}</span> {PNAME[p] ?? p}</h3>
              <p>{PLANET[p].theme.charAt(0).toUpperCase() + PLANET[p].theme.slice(1)}.</p>
              <p className="muted">Ask: {PLANET[p].asks}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="signs">
        <h2>The signs: the <em>how</em></h2>
        <div className="learn-grid">
          {SIGNS.map((s, i) => (
            <article key={s} className="card">
              <h3><span className="g" aria-hidden>{SIGN_GLYPHS[i] + T}</span> {s} <small className="muted">— {SIGN[s].tagline}</small></h3>
              <p><em>{SIGN[s].style.charAt(0).toUpperCase() + SIGN[s].style.slice(1)}.</em> {SIGN[s].gifts}</p>
              <p className="muted">Growth: {SIGN[s].growth}</p>
              <p className="tiny">{ELEMENTS[i % 4]} · {MODALITIES[i % 3]} · ruled by {RULERS[s].modern}{RULERS[s].traditional !== RULERS[s].modern ? ` (traditionally ${RULERS[s].traditional})` : ''}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="houses">
        <h2>The houses: the <em>where</em></h2>
        <p>The twelve houses divide the sky around your birthplace into areas of life. They depend on your exact birth time.</p>
        <ul className="rows card">
          {HOUSE.map((h, i) => (
            <li key={h.name}><div className="row-head"><span className="row-label">{ordinal(i + 1)} house · {h.name}</span></div><p className="row-note">{h.area.charAt(0).toUpperCase() + h.area.slice(1)}.</p></li>
          ))}
        </ul>
      </section>

      <section id="aspects">
        <h2>Aspects: the conversations</h2>
        <p>An aspect is an angle between two planets. Within a few degrees (the <em>orb</em>), they influence each other.</p>
        <ul className="rows card">
          {ASPECTS.slice(0, 6).map((a) => (
            <li key={a.name} className={`tone-${a.nature}`}><div className="row-head"><span className="row-label"><span className="g" aria-hidden>{a.symbol + T}</span>{a.name}</span><span className="row-value">{a.angle}°</span></div><p className="row-note">{ASPECT[a.name].feel}</p></li>
          ))}
        </ul>
      </section>

      <section id="elements">
        <h2>Elements and modalities</h2>
        <div className="learn-grid">
          {ELEMENTS.map((e) => <article key={e} className="card"><h3>{e}</h3><p>{ELEMENT[e].gist.charAt(0).toUpperCase() + ELEMENT[e].gist.slice(1)}.</p><p className="muted">{ELEMENT[e].lots}</p></article>)}
          {MODALITIES.map((m) => <article key={m} className="card"><h3>{m}</h3><p>{MODALITY[m].lots}</p></article>)}
        </div>
      </section>

      <section id="questions" className="card faq">
        <h2>Questions people ask</h2>
        <details><summary>I don’t know my birth time. Is it worth it?</summary><p>Yes. Your Sun, Mercury, Venus, Mars and the slower planets barely change in a day, so most of your chart still works. What you lose is your rising sign, houses and the exact degree of the Moon. Tick “I don’t know my birth time” and we’ll tell you what to treat with caution.</p></details>
        <details><summary>Why is my sign different on another website?</summary><p>Usually one of three things: a wrong timezone (especially daylight saving), a different house system, or the sidereal zodiac used in Vedic astrology. We use the tropical zodiac and look up historical timezones automatically. See <Link href="/tools/house-system-comparison">house systems</Link> and <Link href="/tools/tropical-vs-sidereal-chart">tropical vs sidereal</Link>.</p></details>
        <details><summary>Is astrology real?</summary><p>The planetary positions are real astronomy — calculated here to within arcseconds. The meanings are a centuries-old symbolic tradition, not a scientifically validated way of predicting events. Many people find it a useful language for reflection. Take what helps and leave the rest.</p></details>
        <details><summary>What does retrograde mean?</summary><p>From Earth, planets occasionally appear to move backwards against the stars. They don’t really — it’s a matter of perspective, like overtaking a slower car. Astrologically, retrograde periods are read as times for review and revision.</p></details>
      </section>
    </>
  );
}
