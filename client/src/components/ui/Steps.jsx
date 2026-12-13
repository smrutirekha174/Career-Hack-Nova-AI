/** Compact step indicator: "1 Upload › 2 Review › 3 Report". */
export default function Steps({ steps, current }) {
  return (
    <ol className="mb-6 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px]" aria-label="Progress">
      {steps.map((label, i) => {
        const state = i < current ? 'done' : i === current ? 'active' : 'todo';
        return (
          <li key={label} className="flex items-center gap-2" aria-current={state === 'active' ? 'step' : undefined}>
            <span className={`tabular ${state === 'active' ? 'text-zinc-100' : state === 'done' ? 'text-zinc-400' : 'text-zinc-600'}`}>
              <span className={`mr-1.5 inline-grid h-[18px] w-[18px] place-items-center rounded text-[11px] ${state === 'active' ? 'bg-zinc-100 text-ink-900' : 'border border-white/[0.12]'}`}>{i + 1}</span>
              {label}
            </span>
            {i < steps.length - 1 && <span className="text-zinc-700" aria-hidden>/</span>}
          </li>
        );
      })}
    </ol>
  );
}
