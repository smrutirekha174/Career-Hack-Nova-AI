import { formatDate } from '../utils/format';

/** Line/area chart over REAL data points (hover dots show values). Needs at least 2 points. */
export default function TrendChart({ points, color = '#9b87ff', height = 132, label }) {
  if (!points || points.length < 2) {
    return (
      <div className="grid place-items-center rounded-xl border border-dashed border-white/[0.08] text-center" style={{ height }}>
        <p className="px-6 text-[13px] text-slate-500">{points?.length === 1 ? `One result so far (${points[0].score}). Complete another to see a trend.` : 'Complete at least two sessions to see a trend.'}</p>
      </div>
    );
  }
  const W = 100;
  const H = 40;
  const pad = 2;
  const xs = points.map((_, i) => pad + (i / (points.length - 1)) * (W - pad * 2));
  const ys = points.map((p) => H - (p.score / 100) * (H - 4) - 2);
  const line = xs.map((x, i) => `${i ? 'L' : 'M'}${x.toFixed(2)},${ys[i].toFixed(2)}`).join(' ');
  const area = `${line} L${xs[xs.length - 1]},${H} L${xs[0]},${H} Z`;
  const id = `grad-${(label || 'trend').replace(/\W/g, '')}`;
  const last = points[points.length - 1].score;
  const delta = last - points[points.length - 2].score;
  return (
    <figure>
      <div className="relative" style={{ height }}>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" role="img" aria-label={`${label}: ${points.map((p) => p.score).join(', ')}`}>
          <defs>
            <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor={color} stopOpacity="0.28" />
              <stop offset="1" stopColor={color} stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75].map((g) => (
            <line key={g} x1="0" x2={W} y1={H * g} y2={H * g} stroke="rgb(255 255 255 / 0.05)" strokeDasharray="1 1.5" vectorEffect="non-scaling-stroke" />
          ))}
          <path d={area} fill={`url(#${id})`} />
          <path d={line} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
        </svg>
        {points.map((p, i) => (
          <span
            key={i}
            className="group absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${xs[i]}%`, top: `${(ys[i] / H) * 100}%` }}
          >
            <span className="block h-2.5 w-2.5 rounded-full border-2 border-ink-850 transition-transform group-hover:scale-150" style={{ background: color }} />
            <span className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded-md border border-white/10 bg-ink-700 px-2 py-1 text-[11px] text-slate-200 hidden shadow-lg group-hover:block">
              <b className="tabular">{p.score}</b> · {formatDate(p.date)}
            </span>
          </span>
        ))}
      </div>
      <figcaption className="mt-3 flex items-center justify-between text-[11.5px] text-slate-500">
        <span>{formatDate(points[0].date)}</span>
        <span className="tabular">
          Latest <b className="text-slate-200">{last}</b>{' '}
          <span className={delta > 0 ? 'text-emerald-300' : delta < 0 ? 'text-rose-300' : 'text-slate-500'}>
            ({delta > 0 ? '+' : ''}
            {delta})
          </span>
        </span>
        <span>{formatDate(points[points.length - 1].date)}</span>
      </figcaption>
    </figure>
  );
}
