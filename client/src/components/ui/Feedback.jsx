import { AlertTriangle, RotateCcw, Loader2, Sparkles } from 'lucide-react';
import Button from './Button';

export function Skeleton({ className = '' }) {
  return (
    <div className={`relative overflow-hidden rounded-xl bg-white/[0.04] ${className}`} aria-hidden>
      <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/[0.05] to-transparent" />
    </div>
  );
}

export function Spinner({ label = 'Loading', className = '' }) {
  return (
    <div className={`flex items-center gap-2 text-sm text-slate-400 ${className}`} role="status">
      <Loader2 className="h-4 w-4 animate-spin text-brand-400" aria-hidden />
      <span>{label}</span>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action, compact = false }) {
  return (
    <div className={`relative flex flex-col items-center justify-center overflow-hidden rounded-[var(--radius-card)] border border-dashed border-white/[0.09] px-6 text-center animate-fade-in ${compact ? 'py-8' : 'py-14'}`}>
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-60" />
      {Icon && (
        <span className="relative mb-4 grid h-12 w-12 place-items-center rounded-xl bg-brand-500/10 text-brand-300 ring-1 ring-inset ring-brand-400/20 shadow-[0_0_40px_-10px_rgb(124_102_245/0.6)]">
          <Icon className="h-5 w-5" aria-hidden />
        </span>
      )}
      <h3 className="relative text-[15px] font-semibold">{title}</h3>
      {description && <p className="relative mt-1.5 max-w-sm text-sm text-slate-400">{description}</p>}
      {action && <div className="relative mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ error, onRetry, title = 'Something went wrong' }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-rose-400/20 bg-rose-500/[0.06] p-4 animate-fade-in" role="alert">
      <AlertTriangle className="mt-0.5 h-[18px] w-[18px] shrink-0 text-rose-300" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-rose-200">{title}</p>
        <p className="mt-0.5 text-[13px] text-rose-200/70">{error?.message || 'Please try again.'}</p>
      </div>
      {onRetry && (
        <Button variant="secondary" size="sm" icon={RotateCcw} onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  );
}

/** Honest progress panel shown while the AI works: steps are labels, never fake percentages. */
export function AiWorking({ title, steps }) {
  return (
    <div className="relative overflow-hidden rounded-[var(--radius-card)] border border-brand-400/20 bg-gradient-to-br from-brand-500/[0.08] to-transparent p-5 animate-fade-in" role="status" aria-live="polite">
      <div className="flex items-center gap-3.5">
        <span className="relative grid h-10 w-10 place-items-center rounded-xl bg-brand-500/15 ring-1 ring-inset ring-brand-400/30">
          <span className="absolute inset-0 animate-ping rounded-xl bg-brand-500/20 [animation-duration:2s]" />
          <Sparkles className="h-[18px] w-[18px] text-brand-300" aria-hidden />
        </span>
        <div>
          <p className="font-medium text-slate-100">{title}</p>
          <p className="text-[13px] text-slate-400">Usually 10–40 seconds. You can keep this tab open.</p>
        </div>
      </div>
      {steps && (
        <ul className="mt-4 grid gap-1.5 text-[13px] text-slate-400 sm:grid-cols-2">
          {steps.map((s, i) => (
            <li key={s} className="flex items-center gap-2 animate-fade-in" style={{ animationDelay: `${i * 120}ms` }}>
              <Loader2 className="h-3.5 w-3.5 animate-spin text-brand-400/70 [animation-duration:1.6s]" aria-hidden /> {s}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
