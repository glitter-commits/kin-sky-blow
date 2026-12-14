'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { CATEGORIES, tools } from '../data/tools';

export default function Directory({ live }: { live: string[] }) {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<string>('All');
  const [showPlanned, setShowPlanned] = useState(false);
  const liveSet = useMemo(() => new Set(live), [live]);
  const query = q.trim().toLowerCase();
  const shown = tools.filter((t) =>
    (cat === 'All' || t.category === cat) &&
    (showPlanned || liveSet.has(t.slug)) &&
    (!query || t.name.toLowerCase().includes(query) || t.description.toLowerCase().includes(query)));
  const grouped = CATEGORIES.map((c) => ({ c, list: shown.filter((t) => t.category === c) })).filter((g) => g.list.length);
  const planned = tools.length - live.length;

  return (
    <>
      <div className="search-bar">
        <label htmlFor="q" className="sr-only">Search tools</label>
        <input id="q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${live.length} tools — try “love”, “moon” or “saturn”`} />
      </div>
      <div className="chips" role="group" aria-label="Filter by category">
        {['All', ...CATEGORIES].map((c) => (
          <button key={c} type="button" aria-pressed={c === cat} onClick={() => setCat(c)}>
            {c} <span className="count">{tools.filter((t) => (c === 'All' || t.category === c) && (showPlanned || liveSet.has(t.slug))).length}</span>
          </button>
        ))}
      </div>
      {planned > 0 && <label className="check small"><input type="checkbox" checked={showPlanned} onChange={(e) => setShowPlanned(e.target.checked)} /> Also show the {planned} tools we haven’t built yet</label>}
      {grouped.map(({ c, list }) => (
        <section key={c}>
          <h2>{c}</h2>
          <div className="tool-grid">
            {list.map((t) => (
              <Link className={`tool-card${liveSet.has(t.slug) ? '' : ' planned'}`} key={t.slug} href={`/tools/${t.slug}`}>
                <h3>{t.name}</h3>
                <p>{t.description}</p>
                {!liveSet.has(t.slug) && <span className="badge">Coming later</span>}
              </Link>
            ))}
          </div>
        </section>
      ))}
      {!grouped.length && <p className="card">Nothing matches “{q}”. Try a planet, a sign, or a word like “love” or “career”.</p>}
    </>
  );
}
