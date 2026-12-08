import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="intro">
      <h1>Lost in space</h1>
      <p className="lead">That page doesn’t exist. Try the <Link href="/tools">tools</Link> or head back to <Link href="/">today’s sky</Link>.</p>
    </section>
  );
}
