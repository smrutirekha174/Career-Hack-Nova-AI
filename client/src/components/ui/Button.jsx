import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary:
    'bg-brand-500 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_8px_24px_-8px_rgb(124_102_245/0.6)] hover:bg-brand-400 active:bg-brand-600',
  secondary: 'border border-white/[0.1] bg-white/[0.04] text-slate-100 hover:border-white/[0.16] hover:bg-white/[0.07]',
  outline: 'border border-brand-400/40 bg-brand-500/[0.06] text-brand-300 hover:border-brand-400/70 hover:bg-brand-500/[0.12]',
  ghost: 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-100',
  danger: 'border border-rose-400/20 bg-rose-500/10 text-rose-300 hover:border-rose-400/40 hover:bg-rose-500/15',
};
const SIZES = {
  xs: 'h-7 gap-1.5 rounded-md px-2.5 text-xs',
  sm: 'h-8 gap-1.5 rounded-lg px-3 text-[13px]',
  md: 'h-10 gap-2 rounded-[10px] px-4 text-sm',
  lg: 'h-11 gap-2 rounded-[11px] px-5 text-[15px]',
  icon: 'h-9 w-9 rounded-lg',
};

/** Single source of truth for button styling across the app. */
export default function Button({ variant = 'primary', size = 'md', loading = false, icon: Icon, iconRight: IconRight, className = '', children, disabled, type = 'button', ...props }) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex shrink-0 select-none items-center justify-center font-medium transition-[background-color,border-color,color,transform,box-shadow] duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : Icon ? <Icon className="h-4 w-4" aria-hidden /> : null}
      {children}
      {IconRight && !loading && <IconRight className="h-4 w-4" aria-hidden />}
    </button>
  );
}
