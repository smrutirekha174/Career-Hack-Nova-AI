import { AlertCircle, RotateCcw, Loader2 } from 'lucide-react';
import Button from './Button';
import { EmptyArt } from '../art/Art';

export function Skeleton({ className = '' }) {
  return (
    <div className={`relative overflow-hidden rounded-[var(--radius-card)] bg-slate-200/60 ${className}`} aria-hidden>
      <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/50 to-transparent animate-shimmer" />
    </div>
  );
}

export function Spinner({ label = 'Loading', className = '' }) {
  return (
    <div className={`flex items-center gap-2 text-[13px] text-slate-600 ${className}`} role="status">
      <Loader2 className="h-3.5 w-3.5 animate-spin text-brand-500" aria-hidden />
      <span>{label}</span>
    </div>
  );
}

/** Empty state: icon tile, serif title, guidance and an action. */
export function EmptyState({ icon: Icon, title, description, action, compact = false, className = '', art = false }) {
  return (
    <div className={`flex flex-col items-start rounded-[var(--radius-card)] border border-dashed border-slate-300 bg-white/50 px-7 ${compact ? 'py-7' : 'py-12'} ${className}`}>
      {art && <EmptyArt className="mb-5 h-auto w-[200px]" />}
      {Icon && !art && (
        <span className="mb-5 grid h-11 w-11 place-items-center rounded-xl bg-white text-slate-500 ring-1 ring-inset ring-slate-200">
          <Icon className="h-5 w-5" strokeWidth={1.6} aria-hidden />
        </span>
      )}
      <h3 className="display text-[22px] leading-tight">{title}</h3>
      {description && <p className="mt-2 max-w-md text-[14px] leading-relaxed text-slate-500">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function ErrorState({ error, onRetry, title = 'Something went wrong' }) {
  return (
    <div className="flex items-start gap-3 rounded-[12px] border border-red-200 bg-red-50/70 px-4 py-3.5" role="alert">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="text-[13.5px] font-medium text-red-800">{title}</p>
        <p className="mt-0.5 text-[13px] text-slate-600">{error?.message || 'Please try again.'}</p>
      </div>
      {onRetry && (
        <Button variant="secondary" size="sm" icon={RotateCcw} onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  );
}

/**
 * Shown while the AI works. An indeterminate bar plus what is being checked —
 * never a fake percentage or fake step completion.
 */
export function AiWorking({ title, steps, note = 'Usually 10–40 seconds' }) {
  return (
    <div className="overflow-hidden rounded-[var(--radius-card)] bg-navy-900 text-navy-200 animate-slide-up" role="status" aria-live="polite">
      <div className="relative h-[3px] overflow-hidden bg-white/[0.06]">
        <div className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-brand-400 to-transparent animate-sweep" />
      </div>
      <div className="px-5 py-4">
        <div className="flex items-center gap-3">
          <Loader2 className="h-4 w-4 animate-spin text-brand-300" aria-hidden />
          <p className="text-[14px] font-medium text-white">{title}</p>
          <span className="ml-auto text-[12px] text-navy-400">{note}</span>
        </div>
        {steps && (
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 pl-7 text-[12.5px] text-navy-300">
            {steps.map((s) => (
              <li key={s} className="flex items-center gap-1.5">
                <span className="h-1 w-1 rounded-full bg-navy-500" aria-hidden />
                {s}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
