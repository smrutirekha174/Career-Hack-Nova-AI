import { formatDate } from '../utils/format';

/** Minimal line chart over REAL data points; needs at least two. Hover a point to see its value. */
export default function TrendChart({ points, color = '#6f9afa', height = 110, label }) {
  if (!points || points.length < 2) {
    return (
      <p className="flex items-center text-[13px] text-zinc-500" style={{ height }}>
        {points?.length === 1 ? `One result so far (${points[0].score}). Another will show a trend.` : 'No data yet.'}
      </p>
    );
  }
  const W = 100;
  const H = 40;
  const xs = points.map((_, i) => 1 + (i / (points.length - 1)) * (W - 2));
  const ys = points.map((p) => H - (p.score / 100) * (H - 4) - 2);
  const line = xs.map((x, i) => `${i ? 'L' : 'M'}${x.toFixed(2)},${ys[i].toFixed(2)}`).join(' ');
  const last = points[points.length - 1].score;
  const delta = last - points[points.length - 2].score;
  return (
    <figure>
      <div className="relative" style={{ height }}>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" role="img" aria-label={`${label}: ${points.map((p) => p.score).join(', ')}`}>
          {[0, 0.5, 1].map((g) => (
            <line key={g} x1="0" x2={W} y1={2 + (H - 4) * g} y2={2 + (H - 4) * g} stroke="rgb(255 255 255 / 0.06)" vectorEffect="non-scaling-stroke" />
          ))}
          <path d={line} fill="none" stroke={color} strokeWidth="1.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        </svg>
        {points.map((p, i) => (
          <span key={i} className="group absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${xs[i]}%`, top: `${(ys[i] / H) * 100}%` }}>
            <span className="block h-2 w-2 rounded-full border border-ink-850" style={{ background: color }} />
            <span className="pointer-events-none absolute bottom-full left-1/2 mb-1.5 hidden -translate-x-1/2 whitespace-nowrap rounded border border-white/10 bg-ink-700 px-1.5 py-0.5 text-[11px] text-zinc-200 group-hover:block">
              {p.score} · {formatDate(p.date)}
            </span>
          </span>
        ))}
      </div>
      <figcaption className="mt-2 flex justify-between text-[11.5px] text-zinc-500">
        <span>{formatDate(points[0].date)}</span>
        <span className="tabular">
          Latest <span className="text-zinc-200">{last}</span>{' '}
          <span className={delta > 0 ? 'text-emerald-400' : delta < 0 ? 'text-red-400' : ''}>
            ({delta > 0 ? '+' : ''}
            {delta})
          </span>
        </span>
        <span>{formatDate(points[points.length - 1].date)}</span>
      </figcaption>
    </figure>
  );
}
