import { useId } from 'react';
import { formatDate } from '../utils/format';

/**
 * Line chart over REAL data points (needs at least two). Soft area fill, hover a point for its value.
 * `dark` styles it for navy panels.
 */
export default function TrendChart({ points, color = '#2f57e4', height = 120, label, dark = false, caption = true }) {
  const gid = useId().replace(/:/g, '');
  if (!points || points.length < 2) {
    return (
      <p className={`flex items-center text-[13px] ${dark ? 'text-navy-400' : 'text-slate-500'}`} style={{ height }}>
        {points?.length === 1 ? `One result so far (${points[0].score}). The next one will start a trend.` : 'No results yet.'}
      </p>
    );
  }
  const W = 100;
  const H = 40;
  const xs = points.map((_, i) => 1 + (i / (points.length - 1)) * (W - 2));
  const ys = points.map((p) => H - (p.score / 100) * (H - 6) - 3);
  const line = xs.map((x, i) => `${i ? 'L' : 'M'}${x.toFixed(2)},${ys[i].toFixed(2)}`).join(' ');
  const area = `${line} L${xs[xs.length - 1].toFixed(2)},${H} L${xs[0].toFixed(2)},${H} Z`;
  const last = points[points.length - 1].score;
  const delta = last - points[points.length - 2].score;
  const grid = dark ? 'rgb(255 255 255 / 0.07)' : '#ebe8e1';
  return (
    <figure>
      <div className="relative" style={{ height }}>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" role="img" aria-label={`${label}: ${points.map((p) => p.score).join(', ')}`}>
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={color} stopOpacity={dark ? 0.35 : 0.16} />
              <stop offset="1" stopColor={color} stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0, 0.5, 1].map((g) => (
            <line key={g} x1="0" x2={W} y1={3 + (H - 6) * g} y2={3 + (H - 6) * g} stroke={grid} strokeDasharray={g === 1 ? '0' : '1.5 1.5'} vectorEffect="non-scaling-stroke" />
          ))}
          <path d={area} fill={`url(#${gid})`} />
          <path d={line} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
        </svg>
        {points.map((p, i) => (
          <span key={i} className="group absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${xs[i]}%`, top: `${(ys[i] / H) * 100}%` }}>
            <span className={`block h-2.5 w-2.5 rounded-full border-2 ${dark ? 'border-navy-900' : 'border-white'}`} style={{ background: color }} />
            <span className="pointer-events-none absolute bottom-full left-1/2 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-navy-900 px-2 py-1 text-[11px] text-white shadow-lg group-hover:block">
              {p.score} · {formatDate(p.date)}
            </span>
          </span>
        ))}
      </div>
      {caption && (
        <figcaption className={`mt-3 flex justify-between text-[11.5px] ${dark ? 'text-navy-400' : 'text-slate-400'}`}>
          <span>{formatDate(points[0].date)}</span>
          <span className="tabular">
            Latest <span className={dark ? 'text-white' : 'text-slate-800'}>{last}</span>{' '}
            <span className={delta > 0 ? (dark ? 'text-emerald-400' : 'text-emerald-700') : delta < 0 ? (dark ? 'text-red-400' : 'text-red-700') : ''}>
              ({delta > 0 ? '+' : ''}
              {delta})
            </span>
          </span>
          <span>{formatDate(points[points.length - 1].date)}</span>
        </figcaption>
      )}
    </figure>
  );
}
