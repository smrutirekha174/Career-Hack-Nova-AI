import { useId } from 'react';
import { scoreTone } from '../../utils/format';

/** Radial score gauge (0–100). */
export function ScoreRing({ score, size = 112, stroke = 8, label, sublabel }) {
  const gid = useId().replace(/:/g, '');
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const valid = typeof score === 'number';
  const pct = valid ? Math.max(0, Math.min(100, score)) : 0;
  const tone = scoreTone(score);
  return (
    <div className="relative inline-grid shrink-0 place-items-center" style={{ width: size, height: size }} role="img" aria-label={`${label || 'Score'}: ${valid ? `${score} out of 100` : 'not available'}`}>
      <div className="absolute inset-3 rounded-full blur-2xl" style={{ background: tone.hex, opacity: valid ? 0.12 : 0 }} />
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id={`g${gid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={tone.hex} />
            <stop offset="1" stopColor={tone.hex2} />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgb(255 255 255 / 0.06)" strokeWidth={stroke} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke={`url(#g${gid})`} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c - (pct / 100) * c} style={{ transition: 'stroke-dashoffset 0.9s cubic-bezier(0.2,0.8,0.2,1)' }} />
      </svg>
      <div className="absolute text-center">
        <div className="tabular font-display font-semibold text-slate-50" style={{ fontSize: Math.round(size * 0.27) }}>
          {valid ? score : '—'}
        </div>
        {label && <div className="-mt-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-slate-500">{label}</div>}
        {sublabel && <div className={`mt-0.5 text-[11px] font-medium ${tone.text}`}>{sublabel}</div>}
      </div>
    </div>
  );
}

export function ScoreBar({ label, score, hint }) {
  const valid = typeof score === 'number';
  const tone = scoreTone(score);
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2 text-[13px]">
        <span className="text-slate-400">{label}</span>
        <span className={`tabular font-semibold ${valid ? tone.text : 'text-slate-500'}`}>{valid ? score : hint || 'N/A'}</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={valid ? score : undefined}>
        <div className="h-full rounded-full transition-[width] duration-700 ease-out" style={{ width: `${valid ? score : 0}%`, background: `linear-gradient(90deg, ${tone.hex}, ${tone.hex2})` }} />
      </div>
    </div>
  );
}

export function Badge({ children, tone = 'slate', className = '' }) {
  const tones = {
    slate: 'bg-white/[0.05] text-slate-300 ring-white/10',
    indigo: 'bg-brand-500/10 text-brand-300 ring-brand-400/25',
    sky: 'bg-sky-400/10 text-sky-soft ring-sky-300/20',
    green: 'bg-emerald-400/10 text-emerald-300 ring-emerald-300/20',
    amber: 'bg-amber-400/10 text-amber-300 ring-amber-300/20',
    red: 'bg-rose-400/10 text-rose-300 ring-rose-300/20',
  };
  return <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md px-1.5 py-0.5 text-[11.5px] font-medium ring-1 ring-inset ${tones[tone]} ${className}`}>{children}</span>;
}

export function ScoreBadge({ score }) {
  const tone = scoreTone(score);
  return <Badge tone={tone.badge}>{typeof score === 'number' ? <span className="tabular">{score}/100</span> : 'In progress'}</Badge>;
}
