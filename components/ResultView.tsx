import type { Block, Result } from '../lib/tools/types';
import Wheel, { Dial } from './Wheel';

const T = '︎';

function BlockView({ b }: { b: Block }) {
  switch (b.kind) {
    case 'text':
      return (
        <section className="block">
          {b.title && <h3>{b.title}</h3>}
          {b.body.map((p, i) => <p key={i}>{p}</p>)}
        </section>
      );
    case 'rows':
      return (
        <section className="block">
          {b.title && <h3>{b.title}</h3>}
          {b.intro && <p className="muted">{b.intro}</p>}
          <ul className="rows">
            {b.rows.map((r, i) => (
              <li key={i} className={r.tone ? `tone-${r.tone}` : undefined}>
                <div className="row-head">
                  <span className="row-label">{r.glyph && <span className="g" aria-hidden>{r.glyph + T}</span>}{r.label}</span>
                  {r.value && <span className="row-value">{r.value}</span>}
                </div>
                {r.note && <p className="row-note">{r.note}</p>}
              </li>
            ))}
          </ul>
        </section>
      );
    case 'bars':
      return (
        <section className="block">
          {b.title && <h3>{b.title}</h3>}
          {b.intro && <p className="muted">{b.intro}</p>}
          <ul className="bars">
            {b.bars.map((x) => (
              <li key={x.label}>
                <span className="bar-label">{x.label}</span>
                <span className="bar-track" aria-hidden><span className="bar-fill" style={{ width: `${x.max ? Math.max(2, (x.value / x.max) * 100) : 0}%` }} /></span>
                <span className="bar-value">{Number.isInteger(x.value) ? x.value : x.value.toFixed(1)}</span>
                {x.note && <span className="bar-note">{x.note}</span>}
              </li>
            ))}
          </ul>
        </section>
      );
    case 'wheel':
      return <section className="block">{b.title && <h3>{b.title}</h3>}<Wheel data={b.data} /></section>;
    case 'dial':
      return <section className="block">{b.title && <h3>{b.title}</h3>}<Dial points={b.points} modulus={b.modulus} /></section>;
    case 'grid':
      return (
        <section className="block">
          {b.title && <h3>{b.title}</h3>}
          {b.intro && <p className="muted">{b.intro}</p>}
          <div className="grid-scroll">
            <table className="aspect-grid">
              <thead><tr><th />{b.cols.map((c) => <th key={c.key} scope="col" title={c.name}>{c.glyph + T}</th>)}</tr></thead>
              <tbody>
                {b.rows.map((r, i) => (
                  <tr key={r.key + i}>
                    <th scope="row" title={r.name}>{r.glyph + T}</th>
                    {b.cols.map((c, j) => <td key={c.key} className={b.tones?.[i]?.[j] ? `tone-${b.tones[i][j]}` : undefined}>{b.cells[i][j] ? b.cells[i][j] + (b.cells[i][j]!.length < 3 ? T : '') : ''}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      );
    case 'number':
      return (
        <section className="block number">
          <div className="big-number">{b.value}</div>
          <div><h3>{b.title}</h3>{b.body && <p>{b.body}</p>}</div>
        </section>
      );
  }
}

export default function ResultView({ result }: { result: Result }) {
  return (
    <article className="card result" aria-live="polite">
      {result.headline && <h2 className="headline">{result.headline}</h2>}
      {result.lead && <p className="lead">{result.lead}</p>}
      {result.blocks.map((b, i) => <BlockView key={i} b={b} />)}
      {!!result.notes?.length && (
        <footer className="notes">
          {result.notes.map((n, i) => <p key={i}>{n}</p>)}
        </footer>
      )}
    </article>
  );
}
