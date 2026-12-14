
export const metadata = { title: 'About' };

export default function About() {
  return (
    <>
      <section className="intro">
        <p className="eyebrow">✦ About</p>
        <h1>A free toolkit, made with care</h1>
        <p className="lead">Written in the Stars is a set of astrology and numerology tools that explain themselves. No accounts, no paywalls, no “unlock your full reading” — and nothing about you is sent anywhere.</p>
      </section>
      <section className="card">
        <h2>Your privacy</h2>
        <ul className="plain">
          <li>Every calculation runs in your browser. There is no server-side database.</li>
          <li>Your birth details are saved in your browser’s local storage, on this device only, so you don’t have to retype them. Untick “Remember on this device” or press “Forget my details” at any time.</li>
          <li>The only thing that ever leaves your device is a place name you type into “Search worldwide”, which goes to Open-Meteo’s free geocoding service to find coordinates and a timezone.</li>
        </ul>
      </section>
      <section className="card">
        <h2>How it’s calculated</h2>
        <ul className="plain">
          <li>Planet positions come from <a href="https://github.com/cosinekitty/astronomy">Astronomy Engine</a> (geocentric, apparent, on the true ecliptic of date). That means the <strong>tropical zodiac</strong>.</li>
          <li>Birth times are converted to UTC using the IANA timezone database built into your browser, including historical daylight saving. Records before about 1970 can be patchy; you can override the offset by hand.</li>
          <li>Houses: Whole Sign by default, with Placidus, Porphyry and Equal available. Lunar nodes and Black Moon Lilith use Meeus’s mean formulas, with true versions alongside.</li>
          <li>Where astrological traditions disagree (lot formulas, orbs, zodiacal releasing conventions) each tool tells you which choice it made.</li>
        </ul>
      </section>
      <section className="card">
        <h2>Asteroids, dwarf planets and Uranian points</h2>
        <p>Chiron, Ceres, Juno, Eris, Sedna and the other small bodies start from position-and-velocity snapshots taken from NASA’s <a href="https://ssd.jpl.nasa.gov/horizons/">JPL Horizons</a> system, one every 25 years from 1900. Astronomy Engine’s gravity simulator carries them to your date under the pull of the Sun and planets. They agree with Horizons to within about 0.02°, and are available for 1900–2100.</p>
        <p>The eight Uranian points of the Hamburg School (Cupido to Poseidon) are hypothetical. They follow the Witte/Sieggrün orbits as published in the Swiss Ephemeris, and agree with it to within about 0.01°.</p>
        <p>All of this data ships with the site: nothing about your chart is sent anywhere to calculate it.</p>
      </section>
      <section className="card">
        <h2>A gentle word</h2>
        <p>Astrology is a symbolic language. It can be a lovely way to reflect on your life, but it isn’t science and it can’t tell you what will happen. Please don’t use it to make medical, legal, financial or safety decisions. If you’re struggling, talk to someone you trust or a professional.</p>
      </section>
    </>
  );
}
