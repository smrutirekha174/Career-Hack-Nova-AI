import { AlertCircle, RotateCcw, Loader2 } from 'lucide-react';
import Button from './Button';

export function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-md bg-white/[0.04] ${className}`} aria-hidden />;
}

export function Spinner({ label = 'Loading', className = '' }) {
  return (
    <div className={`flex items-center gap-2 text-[13px] text-zinc-400 ${className}`} role="status">
      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
      <span>{label}</span>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action, compact = false }) {
  return (
    <div className={`flex flex-col items-start rounded-[var(--radius-card)] border border-dashed border-white/[0.1] px-6 ${compact ? 'py-6' : 'py-10'}`}>
      {Icon && <Icon className="mb-3 h-5 w-5 text-zinc-500" aria-hidden />}
      <h3 className="text-[14px] font-semibold">{title}</h3>
      {description && <p className="mt-1 max-w-md text-[13px] text-zinc-500">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({ error, onRetry, title = 'Something went wrong' }) {
  return (
    <div className="flex items-start gap-3 rounded-md border border-red-500/25 bg-red-500/[0.05] px-4 py-3" role="alert">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="text-[13.5px] font-medium text-red-300">{title}</p>
        <p className="text-[13px] text-zinc-400">{error?.message || 'Please try again.'}</p>
      </div>
      {onRetry && (
        <Button variant="secondary" size="sm" icon={RotateCcw} onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  );
}

/** Progress row shown while the AI works. Steps are descriptive labels, never fake percentages. */
export function AiWorking({ title, steps }) {
  return (
    <div className="rounded-md border border-white/[0.08] bg-ink-850 px-4 py-3" role="status" aria-live="polite">
      <div className="flex items-center gap-2.5">
        <Loader2 className="h-4 w-4 animate-spin text-brand-400" aria-hidden />
        <p className="text-[13.5px] font-medium text-zinc-200">{title}</p>
        <span className="ml-auto text-[12px] text-zinc-500">usually 10–40 s</span>
      </div>
      {steps && <p className="mt-1.5 pl-[26px] text-[12.5px] text-zinc-500">{steps.join(' · ')}</p>}
    </div>
  );
}
