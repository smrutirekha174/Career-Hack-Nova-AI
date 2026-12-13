export function LogoMark({ className = 'h-6 w-6' }) {
  return (
    <span className={`grid shrink-0 place-items-center rounded-md bg-zinc-100 text-ink-900 ${className}`} aria-hidden>
      <svg viewBox="0 0 24 24" className="h-[62%] w-[62%]" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 12.5 10 17.5 19 7" />
      </svg>
    </span>
  );
}

export default function Logo({ compact = false }) {
  return (
    <span className="flex items-center gap-2">
      <LogoMark />
      {!compact && <span className="text-[14px] font-semibold tracking-tight text-zinc-100">CareerPilot</span>}
    </span>
  );
}
