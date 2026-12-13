import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary: 'bg-brand-500 text-white shadow-[0_1px_2px_rgb(16_24_40/0.12),inset_0_1px_0_rgb(255_255_255/0.12)] hover:bg-brand-600 border border-brand-600/40',
  secondary: 'border border-slate-300 bg-white text-slate-800 shadow-[0_1px_2px_rgb(16_24_40/0.05)] hover:bg-slate-50 hover:border-slate-400',
  outline: 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50',
  ghost: 'border border-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900',
  danger: 'border border-slate-300 bg-white text-red-600 hover:bg-red-50 hover:border-red-300',
};
const SIZES = {
  xs: 'h-7 gap-1.5 rounded-md px-2 text-xs',
  sm: 'h-8 gap-1.5 rounded-lg px-3 text-[13px]',
  md: 'h-9 gap-2 rounded-lg px-3.5 text-[13.5px]',
  lg: 'h-10 gap-2 rounded-lg px-4 text-sm',
  icon: 'h-8 w-8 rounded-lg',
};

/** Single source of truth for button styling. */
export default function Button({ variant = 'primary', size = 'md', loading = false, icon: Icon, iconRight: IconRight, className = '', children, disabled, type = 'button', ...props }) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex shrink-0 select-none items-center justify-center font-medium transition-colors duration-100 disabled:pointer-events-none disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : Icon ? <Icon className="h-4 w-4" aria-hidden /> : null}
      {children}
      {IconRight && !loading && <IconRight className="h-4 w-4" aria-hidden />}
    </button>
  );
}
