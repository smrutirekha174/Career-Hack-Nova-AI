import { Check } from 'lucide-react';

/** Horizontal step indicator for multi-stage flows. `current` is the 0-based active step. */
export default function Steps({ steps, current }) {
  return (
    <ol className="mb-7 flex items-center gap-2 overflow-x-auto text-[13px]" aria-label="Progress">
      {steps.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={label} className="flex shrink-0 items-center gap-2" aria-current={active ? 'step' : undefined}>
            <span className={`grid h-6 w-6 place-items-center rounded-full text-[11px] font-semibold transition-colors ${done ? 'bg-emerald-400/15 text-emerald-300' : active ? 'bg-brand-500 text-white shadow-[0_0_16px_-2px_rgb(124_102_245/0.8)]' : 'bg-white/[0.05] text-slate-500'}`}>
              {done ? <Check className="h-3.5 w-3.5" aria-hidden /> : i + 1}
            </span>
            <span className={active ? 'font-medium text-slate-100' : done ? 'text-slate-300' : 'text-slate-500'}>{label}</span>
            {i < steps.length - 1 && <span className={`mx-1 h-px w-8 sm:w-12 ${done ? 'bg-emerald-400/40' : 'bg-white/[0.08]'}`} aria-hidden />}
          </li>
        );
      })}
    </ol>
  );
}
