export function LogoMark({ className = 'h-8 w-8' }) {
  return (
    <span className={`relative grid shrink-0 place-items-center rounded-[10px] bg-gradient-to-br from-brand-400 to-brand-600 shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_6px_20px_-6px_rgb(124_102_245/0.7)] ${className}`}>
      <svg viewBox="0 0 24 24" className="h-[58%] w-[58%]" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M7 3.5h7l4 4v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1z" opacity="0.55" />
        <path d="m9 13.5 2.2 2.2L15.5 11.4" />
      </svg>
    </span>
  );
}

export default function Logo({ compact = false }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      {!compact && (
        <span className="leading-tight">
          <span className="block text-[15px] font-semibold tracking-tight text-slate-50">CareerPilot<span className="text-brand-300"> AI</span></span>
          <span className="block text-[11px] text-slate-500">Resume Tailor & Interview Coach</span>
        </span>
      )}
    </span>
  );
}
