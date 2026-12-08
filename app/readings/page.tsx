import Link from 'next/link';

export const metadata = { title: 'Personal readings' };

export default function Readings() {
  return (
    <>
      <section className="intro">
        <p className="eyebrow">✦ Readings</p>
        <h1>Personal readings</h1>
        <p className="lead">One-to-one readings with a human astrologer aren’t open yet. When they are, you’ll find the details here — with clear prices up front.</p>
      </section>
      <section className="card">
        <h2>In the meantime</h2>
        <p>These tools cover most of what a first reading would: start with <Link href="/tools/big-three">your Big Three</Link>, then <Link href="/tools/natal-birth-chart">your full chart</Link>, and then <Link href="/tools/current-transits">what’s happening now</Link>.</p>
      </section>
    </>
  );
}
