/** Flat bordered surface. Use sparingly: prefer dividers inside one card over nested cards. */
export function Card({ className = '', interactive = false, children, ...props }) {
  return (
    <div className={`surface min-w-0 p-5 ${interactive ? 'transition-colors hover:border-white/[0.14]' : ''} ${className}`} {...props}>
      {children}
    </div>
  );
}

/** Small muted icon (kept for API compatibility; tone intentionally ignored to keep one accent). */
export function IconTile({ icon: Icon, size = 'md' }) {
  const s = size === 'lg' ? 'h-9 w-9 [&>svg]:h-[18px] [&>svg]:w-[18px]' : size === 'sm' ? 'h-7 w-7 [&>svg]:h-3.5 [&>svg]:w-3.5' : 'h-8 w-8 [&>svg]:h-4 [&>svg]:w-4';
  return (
    <span className={`grid shrink-0 place-items-center rounded-md border border-white/[0.08] bg-white/[0.02] text-zinc-400 ${s}`}>
      <Icon aria-hidden />
    </span>
  );
}

/** Section header inside a card: title + optional description and action. Icons are optional and muted. */
export function CardHeader({ title, subtitle, icon: Icon, action }) {
  return (
    <div className="mb-4 flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h3 className="flex items-center gap-2 text-[14px] font-semibold text-zinc-100">
          {Icon && <Icon className="h-4 w-4 text-zinc-500" aria-hidden />}
          {title}
        </h3>
        {subtitle && <p className="mt-0.5 text-[13px] text-zinc-500">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function SectionLabel({ icon: Icon, children, className = '' }) {
  return (
    <p className={`mb-2 flex items-center gap-1.5 eyebrow ${className}`}>
      {Icon && <Icon className="h-3 w-3" aria-hidden />} {children}
    </p>
  );
}

/** Thin horizontal rule. */
export const Divider = ({ className = '' }) => <div className={`h-px bg-white/[0.06] ${className}`} />;
