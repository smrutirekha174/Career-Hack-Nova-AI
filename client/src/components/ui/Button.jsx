import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary: 'bg-brand-500 text-white hover:bg-brand-600 border border-transparent',
  secondary: 'border border-white/[0.1] bg-white/[0.03] text-zinc-200 hover:bg-white/[0.07] hover:border-white/[0.14]',
  outline: 'border border-white/[0.12] text-zinc-200 hover:bg-white/[0.05]',
  ghost: 'border border-transparent text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-100',
  danger: 'border border-white/[0.1] bg-transparent text-red-400 hover:bg-red-500/10 hover:border-red-500/30',
};
const SIZES = {
  xs: 'h-7 gap-1.5 px-2 text-xs',
  sm: 'h-8 gap-1.5 px-2.5 text-[13px]',
  md: 'h-9 gap-2 px-3.5 text-[13.5px]',
  lg: 'h-10 gap-2 px-4 text-sm',
  icon: 'h-8 w-8',
};

/** Single source of truth for button styling. */
export default function Button({ variant = 'primary', size = 'md', loading = false, icon: Icon, iconRight: IconRight, className = '', children, disabled, type = 'button', ...props }) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex shrink-0 select-none items-center justify-center rounded-md font-medium transition-colors duration-100 disabled:pointer-events-none disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    >
      {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : Icon ? <Icon className="h-3.5 w-3.5" aria-hidden /> : null}
      {children}
      {IconRight && !loading && <IconRight className="h-3.5 w-3.5" aria-hidden />}
    </button>
  );
}
