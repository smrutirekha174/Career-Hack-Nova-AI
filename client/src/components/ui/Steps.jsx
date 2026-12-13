import { Check } from 'lucide-react';

/** Horizontal stepper: numbered markers joined by a rule. */
export default function Steps({ steps, current }) {
  return (
    <ol className="mb-8 flex items-center gap-3 overflow-x-auto text-[13px]" aria-label="Progress">
      {steps.map((label, i) => {
        const state = i < current ? 'done' : i === current ? 'active' : 'todo';
        return (
          <li key={label} className="flex shrink-0 items-center gap-3" aria-current={state === 'active' ? 'step' : undefined}>
            <span className="flex items-center gap-2.5">
              <span
                className={`grid h-6 w-6 place-items-center rounded-full text-[11.5px] font-semibold tabular ${state === 'active' ? 'bg-navy-900 text-white' : state === 'done' ? 'bg-emerald-600 text-white' : 'bg-white text-slate-400 ring-1 ring-inset ring-slate-300'}`}
              >
                {state === 'done' ? <Check className="h-3.5 w-3.5" strokeWidth={2.6} aria-label="Done" /> : i + 1}
              </span>
              <span className={state === 'active' ? 'font-medium text-slate-900' : state === 'done' ? 'text-slate-700' : 'text-slate-400'}>{label}</span>
            </span>
            {i < steps.length - 1 && <span className={`h-px w-8 sm:w-14 ${i < current ? 'bg-emerald-600/50' : 'bg-slate-300'}`} aria-hidden />}
          </li>
        );
      })}
    </ol>
  );
}
