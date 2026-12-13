import { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary: 'bg-brand-500 text-white shadow-[0_1px_2px_rgb(18_23_35/0.14),inset_0_1px_0_rgb(255_255_255/0.14)] hover:bg-brand-600',
  dark: 'bg-navy-900 text-white shadow-[0_1px_2px_rgb(18_23_35/0.2),inset_0_1px_0_rgb(255_255_255/0.08)] hover:bg-navy-800',
  secondary: 'border border-slate-300 bg-white text-slate-800 shadow-[0_1px_2px_rgb(18_23_35/0.05)] hover:border-slate-400 hover:bg-slate-50',
  outline: 'border border-slate-300 bg-transparent text-slate-800 hover:bg-white',
  ghost: 'text-slate-600 hover:bg-slate-900/[0.05] hover:text-slate-900',
  danger: 'bg-red-600 text-white shadow-[0_1px_2px_rgb(18_23_35/0.14)] hover:bg-red-700',
};
const SIZES = {
  xs: 'h-7 gap-1.5 rounded-md px-2 text-xs',
  sm: 'h-8 gap-1.5 rounded-lg px-3 text-[13px]',
  md: 'h-9 gap-2 rounded-[10px] px-3.5 text-[13.5px]',
  lg: 'h-11 gap-2 rounded-[11px] px-5 text-[14px]',
  icon: 'h-8 w-8 rounded-lg',
};

/** Single source of truth for button styling. Pass `as` (e.g. Link) to render a link with button styles. */
const Button = forwardRef(function Button(
  { as: As = 'button', variant = 'primary', size = 'md', loading = false, icon: Icon, iconRight: IconRight, className = '', children, disabled, type, ...props },
  ref
) {
  const isButton = As === 'button';
  return (
    <As
      ref={ref}
      type={isButton ? type || 'button' : undefined}
      disabled={isButton ? disabled || loading : undefined}
      className={`inline-flex shrink-0 select-none items-center justify-center font-medium transition-[background-color,border-color,color,box-shadow] duration-150 disabled:pointer-events-none disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : Icon ? <Icon className="h-4 w-4" aria-hidden /> : null}
      {children}
      {IconRight && !loading && <IconRight className="h-4 w-4" aria-hidden />}
    </As>
  );
});

export default Button;
