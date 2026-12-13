import { scoreTone } from '../../utils/format';

/** Circular gauge with the score in serif type. Renders "—" when there is no score. */
export function ScoreRing({ score, size = 128, label, sublabel, stroke = 8, dark = false }) {
  const valid = typeof score === 'number';
  const tone = scoreTone(score);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const fs = size >= 150 ? 'text-[46px]' : size >= 120 ? 'text-[38px]' : size >= 90 ? 'text-[28px]' : 'text-[20px]';
  return (
    <div className="flex shrink-0 flex-col items-center" role="img" aria-label={`${label || 'Score'}: ${valid ? `${score} out of 100` : 'not available'}`}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90" aria-hidden>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={dark ? 'rgb(255 255 255 / 0.1)' : '#ece9e2'} strokeWidth={stroke} />
          {valid && (
            <circle
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={tone.hex}
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeDasharray={c}
              strokeDashoffset={c * (1 - score / 100)}
              className="transition-[stroke-dashoffset] duration-700 ease-out"
            />
          )}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`display-num leading-none ${fs} ${dark ? 'text-white' : 'text-slate-900'}`}>{valid ? score : '—'}</span>
          {valid && size >= 90 && <span className={`mt-1 text-[11px] ${dark ? 'text-navy-400' : 'text-slate-400'}`}>of 100</span>}
        </div>
      </div>
      {label && <p className={`mt-3 text-[12px] font-medium ${dark ? 'text-navy-300' : 'text-slate-500'}`}>{label}</p>}
      {sublabel && <p className={`mt-0.5 text-[12.5px] font-semibold ${dark ? 'text-white' : tone.text}`}>{sublabel}</p>}
    </div>
  );
}

export function ScoreBar({ label, score, hint }) {
  const valid = typeof score === 'number';
  const tone = scoreTone(score);
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2 text-[13px]">
        <span className="text-slate-600">{label}</span>
        <span className={`tabular font-semibold ${valid ? tone.text : 'text-slate-400'}`}>{valid ? score : hint || 'N/A'}</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={valid ? score : undefined}>
        <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${valid ? score : 0}%`, background: tone.hex }} />
      </div>
    </div>
  );
}

export function Badge({ children, tone = 'slate', className = '' }) {
  const tones = {
    slate: 'bg-slate-100 text-slate-600 ring-slate-200',
    indigo: 'bg-brand-50 text-brand-700 ring-brand-100',
    sky: 'bg-brand-50 text-brand-700 ring-brand-100',
    green: 'bg-emerald-50 text-emerald-700 ring-emerald-200/70',
    amber: 'bg-amber-50 text-amber-800 ring-amber-200/70',
    red: 'bg-red-50 text-red-700 ring-red-200/70',
  };
  return <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[11.5px] font-medium ring-1 ring-inset ${tones[tone]} ${className}`}>{children}</span>;
}

/** Score as a compact coloured number (used in lists/tables). */
export function ScoreBadge({ score }) {
  if (typeof score !== 'number') return <Badge tone="slate">In progress</Badge>;
  const t = scoreTone(score);
  return (
    <span className="inline-flex items-baseline gap-0.5">
      <span className={`display-num text-[18px] leading-none ${t.text}`}>{score}</span>
      <span className="text-[11px] text-slate-400">/100</span>
    </span>
  );
}
