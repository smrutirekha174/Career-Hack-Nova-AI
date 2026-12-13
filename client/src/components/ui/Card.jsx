/** White surface. Use for content that needs a container; prefer hairlines and spacing elsewhere. */
export function Card({ className = '', interactive = false, children, ...props }) {
  return (
    <div className={`surface min-w-0 p-6 ${interactive ? 'transition-shadow hover:shadow-[var(--shadow-lift)]' : ''} ${className}`} {...props}>
      {children}
    </div>
  );
}

/** Small icon tile. */
export function IconTile({ icon: Icon, size = 'md', tone = 'paper' }) {
  const s = size === 'lg' ? 'h-10 w-10 [&>svg]:h-5 [&>svg]:w-5' : size === 'sm' ? 'h-7 w-7 [&>svg]:h-3.5 [&>svg]:w-3.5' : 'h-9 w-9 [&>svg]:h-[18px] [&>svg]:w-[18px]';
  const t = tone === 'brand' ? 'bg-brand-50 text-brand-600 ring-brand-100' : tone === 'ink' ? 'bg-navy-900 text-white ring-navy-900' : 'bg-slate-50 text-slate-600 ring-slate-200';
  return (
    <span className={`grid shrink-0 place-items-center rounded-[10px] ring-1 ring-inset ${t} ${s}`}>
      <Icon strokeWidth={1.7} aria-hidden />
    </span>
  );
}

/** Header inside a card: title + optional description and action. */
export function CardHeader({ title, subtitle, icon: Icon, action, className = '' }) {
  return (
    <div className={`mb-5 flex items-start justify-between gap-3 ${className}`}>
      <div className="min-w-0">
        <h3 className="flex items-center gap-2 text-[15px] font-semibold text-slate-900">
          {Icon && <Icon className="h-4 w-4 text-slate-400" strokeWidth={1.8} aria-hidden />}
          {title}
        </h3>
        {subtitle && <p className="mt-1 text-[13px] leading-relaxed text-slate-500">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

/** Uppercase section label followed by a hairline that runs to the edge. */
export function SectionTitle({ children, action, className = '', id }) {
  return (
    <div className={`mb-4 flex items-center gap-4 ${className}`}>
      <h2 id={id} className="section-title flex-1">
        {children}
      </h2>
      {action && <div className="shrink-0 text-[13px]">{action}</div>}
    </div>
  );
}

export function SectionLabel({ icon: Icon, children, className = '' }) {
  return (
    <p className={`eyebrow mb-2 flex items-center gap-1.5 ${className}`}>
      {Icon && <Icon className="h-3 w-3" aria-hidden />} {children}
    </p>
  );
}

/** Thin horizontal rule. */
export const Divider = ({ className = '' }) => <div className={`h-px bg-slate-200 ${className}`} />;
