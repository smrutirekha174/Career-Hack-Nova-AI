export function LogoMark({ className = 'h-7 w-7' }) {
  return (
    <span className={`grid shrink-0 place-items-center rounded-lg bg-brand-500 text-white shadow-[inset_0_-1px_0_rgb(0_0_0/0.12)] ${className}`} aria-hidden>
      <svg viewBox="0 0 24 24" className="h-[58%] w-[58%]" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7 4h7l4 4v11a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z" opacity="0.45" />
        <path d="m9 13.2 2.2 2.2 4.3-4.4" />
      </svg>
    </span>
  );
}

export default function Logo({ compact = false }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      {!compact && (
        <span className="leading-none">
          <span className="block text-[15px] font-semibold tracking-[-0.01em] text-slate-900">CareerPilot</span>
        </span>
      )}
    </span>
  );
}
