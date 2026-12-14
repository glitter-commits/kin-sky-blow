import Link from 'next/link';
import { notFound } from 'next/navigation';
import Calculator from '../../../components/Calculator';
import { tools } from '../../../data/tools';
import { IMPLEMENTATIONS } from '../../../lib/tools';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return tools.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const t = tools.find((x) => x.slug === slug);
  return { title: t?.name ?? 'Tool', description: t?.description };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const t = tools.find((x) => x.slug === slug);
  if (!t) notFound();
  const live = !!IMPLEMENTATIONS[slug];
  const related = tools.filter((x) => x.category === t.category && x.slug !== slug && IMPLEMENTATIONS[x.slug]).slice(0, 6);
  return (
    <>
      <nav className="crumbs" aria-label="Breadcrumb"><Link href="/tools">Tools</Link> <span aria-hidden>›</span> {t.category}</nav>
      <section className="intro">
        <h1>{t.name}</h1>
        <p className="lead">{t.description}</p>
      </section>
      {live ? <Calculator slug={slug} /> : notFound()}
      {related.length > 0 && (
        <section>
          <h2>Related</h2>
          <div className="tool-grid">
            {related.map((r) => <Link key={r.slug} className="tool-card" href={`/tools/${r.slug}`}><h3>{r.name}</h3><p>{r.description}</p></Link>)}
          </div>
        </section>
      )}
    </>
  );
}

