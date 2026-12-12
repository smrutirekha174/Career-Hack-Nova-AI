export function Card({ className = '', interactive = false, children, ...props }) {
  return (
    <div className={`surface min-w-0 p-5 sm:p-6 ${interactive ? 'transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-white/[0.14]' : ''} ${className}`} {...props}>
      {children}
    </div>
  );
}

export function IconTile({ icon: Icon, tone = 'brand', size = 'md' }) {
  const tones = {
    brand: 'bg-brand-500/12 text-brand-300 ring-brand-400/20',
    sky: 'bg-sky-400/10 text-sky-soft ring-sky-300/20',
    green: 'bg-emerald-400/10 text-emerald-300 ring-emerald-300/20',
    amber: 'bg-amber-400/10 text-amber-300 ring-amber-300/20',
    slate: 'bg-white/[0.05] text-slate-300 ring-white/10',
  };
  const sizes = { sm: 'h-8 w-8 rounded-lg [&>svg]:h-4 [&>svg]:w-4', md: 'h-9 w-9 rounded-[10px] [&>svg]:h-[18px] [&>svg]:w-[18px]', lg: 'h-11 w-11 rounded-xl [&>svg]:h-5 [&>svg]:w-5' };
  return (
    <span className={`grid shrink-0 place-items-center ring-1 ring-inset ${tones[tone]} ${sizes[size]}`}>
      <Icon aria-hidden />
    </span>
  );
}

export function CardHeader({ title, subtitle, icon, tone, action }) {
  return (
    <div className="mb-5 flex items-start justify-between gap-3">
      <div className="flex min-w-0 items-start gap-3">
        {icon && <IconTile icon={icon} tone={tone} />}
        <div className="min-w-0">
          <h3 className="text-[15px] font-semibold leading-6">{title}</h3>
          {subtitle && <p className="mt-0.5 text-[13px] text-slate-500">{subtitle}</p>}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

/** Small labelled section divider used inside cards. */
export function SectionLabel({ icon: Icon, children, className = '' }) {
  return (
    <p className={`mb-2.5 flex items-center gap-2 eyebrow ${className}`}>
      {Icon && <Icon className="h-3.5 w-3.5" aria-hidden />} {children}
    </p>
  );
}
