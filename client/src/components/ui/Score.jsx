import { scoreTone } from '../../utils/format';

/**
 * Plain numeric score (replaces decorative rings): large number, /100, optional label.
 * `size` is kept for API compatibility and only scales the number.
 */
export function ScoreRing({ score, size = 112, label, sublabel }) {
  const valid = typeof score === 'number';
  const tone = scoreTone(score);
  const fs = size >= 140 ? 'text-[44px]' : size >= 110 ? 'text-[36px]' : 'text-[28px]';
  return (
    <div className="shrink-0" role="img" aria-label={`${label || 'Score'}: ${valid ? `${score} out of 100` : 'not available'}`}>
      {label && <p className="eyebrow mb-1">{label}</p>}
      <p className="flex items-baseline gap-1 leading-none">
        <span className={`tabular font-semibold tracking-tight text-slate-900 ${fs}`}>{valid ? score : '—'}</span>
        {valid && <span className="text-sm text-slate-500">/100</span>}
      </p>
      {sublabel && <p className={`mt-1.5 text-[12.5px] font-medium ${tone.text}`}>{sublabel}</p>}
    </div>
  );
}

export function ScoreBar({ label, score, hint }) {
  const valid = typeof score === 'number';
  const tone = scoreTone(score);
  return (
    <div>
      <div className="mb-1 flex items-center justify-between gap-2 text-[13px]">
        <span className="text-slate-600">{label}</span>
        <span className={`tabular font-medium ${valid ? 'text-slate-800' : 'text-slate-400'}`}>{valid ? score : hint || 'N/A'}</span>
      </div>
      <div className="h-1 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={valid ? score : undefined}>
        <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${valid ? score : 0}%`, background: tone.hex }} />
      </div>
    </div>
  );
}

export function Badge({ children, tone = 'slate', className = '' }) {
  const tones = {
    slate: 'border-slate-200 text-slate-600',
    indigo: 'border-brand-500/30 text-brand-600',
    sky: 'border-brand-500/30 text-brand-600',
    green: 'border-emerald-500/25 text-emerald-600',
    amber: 'border-amber-500/25 text-amber-600',
    red: 'border-red-500/25 text-red-600',
  };
  return <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded border px-1.5 py-px text-[11.5px] font-medium ${tones[tone]} ${className}`}>{children}</span>;
}

/** Score as plain coloured number (used in lists/tables). */
export function ScoreBadge({ score }) {
  if (typeof score !== 'number') return <span className="text-[12px] text-slate-500">In progress</span>;
  return (
    <span className={`tabular text-[13px] font-medium ${scoreTone(score).text}`}>
      {score}
      <span className="text-slate-400">/100</span>
    </span>
  );
}
