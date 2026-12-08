import { formatLon, norm, SIGN_GLYPHS, SIGNS, type Point } from '../lib/astro';
import type { WheelData } from '../lib/tools/types';

const T = '︎'; // ask for text (not emoji) glyphs
const C = 200;

/** Spread labels so glyphs closer than `gap` degrees don't overlap. */
function spread(points: Point[], gap: number) {
  const sorted = [...points].sort((a, b) => a.lon - b.lon).map((p) => ({ p, at: p.lon }));
  for (let pass = 0; pass < 80; pass++) {
    for (let i = 0; i < sorted.length; i++) {
      const a = sorted[i], b = sorted[(i + 1) % sorted.length];
      if (sorted.length < 2) break;
      const d = norm(b.at - a.at);
      if (d < gap) {
        const push = (gap - d) / 2;
        a.at = norm(a.at - push);
        b.at = norm(b.at + push);
      }
    }
  }
  return sorted;
}

export default function Wheel({ data }: { data: WheelData }) {
  const asc = data.asc ?? 0;
  const angle = (lon: number) => ((180 + lon - asc) * Math.PI) / 180;
  const xy = (lon: number, r: number) => [C + r * Math.cos(angle(lon)), C - r * Math.sin(angle(lon))] as const;
  const bi = !!data.outer?.length;
  const R = { zOut: 196, zIn: 166, outer: 148, inner: bi ? 116 : 136, hub: bi ? 78 : 92 };

  const line = (lon: number, r1: number, r2: number, props: React.SVGProps<SVGLineElement>) => {
    const [x1, y1] = xy(lon, r1), [x2, y2] = xy(lon, r2);
    return <line x1={x1} y1={y1} x2={x2} y2={y2} {...props} />;
  };

  const planetLayer = (pts: Point[], r: number, cls: string, tick: number) =>
    spread(pts, bi ? 8 : 7.5).map(({ p, at }) => {
      const [x, y] = xy(at, r);
      return (
        <g key={cls + p.key} className={cls}>
          {line(p.lon, tick, tick - 6, { className: 'tick' })}
          <text x={x} y={y} className="glyph" textAnchor="middle" dominantBaseline="central">
            <title>{`${p.name} ${formatLon(p.lon)}${(p.speed ?? 0) < 0 ? ' retrograde' : ''}`}</title>
            {p.glyph + T}
          </text>
          {(p.speed ?? 0) < 0 && <text x={x + 8} y={y + 7} className="retro">℞</text>}
        </g>
      );
    });

  const summary = data.inner.map((p) => `${p.name} ${formatLon(p.lon)}`).join(', ');

  return (
    <figure className="wheel">
      <svg viewBox="0 0 400 400" role="img" aria-label={`Chart wheel. ${summary}`}>
        <circle cx={C} cy={C} r={R.zOut} className="ring" />
        <circle cx={C} cy={C} r={R.zIn} className="ring" />
        <circle cx={C} cy={C} r={R.hub} className="ring faint" />
        {bi && <circle cx={C} cy={C} r={(R.outer + R.inner) / 2 + 2} className="ring faint" />}
        {SIGNS.map((s, i) => {
          const [x, y] = xy(i * 30 + 15, (R.zOut + R.zIn) / 2);
          return (
            <g key={s}>
              {line(i * 30, R.zIn, R.zOut, { className: 'divider' })}
              <text x={x} y={y} className={`sign el-${i % 4}`} textAnchor="middle" dominantBaseline="central"><title>{s}</title>{SIGN_GLYPHS[i] + T}</text>
            </g>
          );
        })}
        {Array.from({ length: 72 }, (_, i) => line(i * 5, R.zIn, R.zIn - (i % 2 ? 3 : 5), { key: 'd' + i, className: 'divider faint' }))}
        {data.cusps?.map((c, i) => {
          const [x, y] = xy(c + norm((data.cusps![(i + 1) % 12] - c)) / 2, R.hub + 9);
          return (
            <g key={'h' + i}>
              {line(c, R.hub, R.zIn, { className: i % 3 === 0 ? 'axis' : 'cusp' })}
              <text x={x} y={y} className="house-num" textAnchor="middle" dominantBaseline="central">{i + 1}</text>
            </g>
          );
        })}
        {data.asc != null && (() => { const [x, y] = xy(data.asc!, R.zOut + 0); return <text x={x - 2} y={y - 6} className="angle-label" textAnchor="start">AC</text>; })()}
        {data.mc != null && (() => { const [x, y] = xy(data.mc!, R.zIn - 12); return <text x={x} y={y} className="angle-label" textAnchor="middle">MC</text>; })()}
        {data.lines?.map((l, i) => {
          const [x1, y1] = xy(l.a, R.hub - 2), [x2, y2] = xy(l.b, R.hub - 2);
          return <line key={'a' + i} x1={x1} y1={y1} x2={x2} y2={y2} className={`aspect ${l.nature}`} />;
        })}
        {planetLayer(data.inner, R.inner, 'inner', bi ? (R.outer + R.inner) / 2 + 2 : R.zIn)}
        {bi && planetLayer(data.outer!, R.outer + 4, 'outer', R.zIn)}
      </svg>
      {(data.innerLabel || data.outerLabel) && (
        <figcaption><span className="key inner">● {data.innerLabel}</span> <span className="key outer">● {data.outerLabel}</span></figcaption>
      )}
    </figure>
  );
}

export function Dial({ points, modulus }: { points: Point[]; modulus: number }) {
  const at = (lon: number, r: number) => {
    const a = ((norm(lon) % modulus) / modulus) * 2 * Math.PI - Math.PI / 2;
    return [C + r * Math.cos(a), C + r * Math.sin(a)] as const;
  };
  const spreadPts = spread(points.map((p) => ({ ...p, lon: ((norm(p.lon) % modulus) / modulus) * 360 })), 9);
  const major = modulus === 360 ? 30 : modulus / 8;
  return (
    <figure className="wheel">
      <svg viewBox="0 0 400 400" role="img" aria-label={`${modulus} degree dial`}>
        <circle cx={C} cy={C} r={180} className="ring" />
        <circle cx={C} cy={C} r={60} className="ring faint" />
        {Array.from({ length: modulus }, (_, d) => {
          const [x1, y1] = at(d, 180), [x2, y2] = at(d, d % major === 0 ? 168 : 175);
          return <line key={d} x1={x1} y1={y1} x2={x2} y2={y2} className={d % major === 0 ? 'divider' : 'divider faint'} />;
        })}
        {Array.from({ length: modulus / major }, (_, i) => {
          const [x, y] = at(i * major, 192);
          return <text key={'l' + i} x={x} y={y} className="house-num" textAnchor="middle" dominantBaseline="central">{i * major}°</text>;
        })}
        {spreadPts.map(({ p, at: deg }) => {
          const orig = points.find((q) => q.key === p.key)!;
          const [x1, y1] = at(orig.lon, 168), [x2, y2] = at(orig.lon, 70);
          const a = (deg / 360) * 2 * Math.PI - Math.PI / 2;
          return (
            <g key={p.key}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} className="pointer" />
              <text x={C + 148 * Math.cos(a)} y={C + 148 * Math.sin(a)} className="glyph" textAnchor="middle" dominantBaseline="central"><title>{p.name}</title>{p.glyph + T}</text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}
