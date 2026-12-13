/** CareerPilot mark: a rising flight path inside a rounded square. */
export function LogoMark({ className = 'h-8 w-8', tone = 'ink' }) {
  const bg = tone === 'brand' ? 'bg-brand-500' : tone === 'light' ? 'bg-white/10 ring-1 ring-inset ring-white/15' : 'bg-navy-900';
  return (
    <span className={`grid shrink-0 place-items-center rounded-[9px] ${bg} ${className}`} aria-hidden>
      <svg viewBox="0 0 24 24" className="h-[64%] w-[64%]" fill="none" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3.5 17.5l5.6-5.6 3.9 3.9 7.4-7.4" stroke="#fff" />
        <path d="M14.6 8.1h5.8v5.8" stroke={tone === 'brand' ? '#c9d6ff' : '#8aa4f7'} />
      </svg>
    </span>
  );
}

/** Wordmark. `tone="light"` is for dark (navy) backgrounds. */
export default function Logo({ compact = false, tone = 'dark' }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark tone={tone === 'light' ? 'brand' : 'ink'} />
      {!compact && (
        <span className={`font-display text-[19px] font-[520] leading-none tracking-[-0.02em] ${tone === 'light' ? 'text-white' : 'text-slate-900'}`}>
          CareerPilot
        </span>
      )}
    </span>
  );
}
