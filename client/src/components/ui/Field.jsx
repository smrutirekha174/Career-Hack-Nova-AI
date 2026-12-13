import { useId, useState } from 'react';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';

function Wrapper({ id, label, hint, error, required, children, counter }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <div className="flex items-baseline justify-between gap-2">
          <label htmlFor={id} className="text-[13px] font-medium text-slate-800">
            {label} {required && <span className="text-brand-500" aria-hidden>*</span>}
          </label>
          {counter}
        </div>
      )}
      {children}
      {error ? (
        <p id={`${id}-error`} className="flex items-center gap-1.5 text-xs text-red-600" role="alert">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden /> {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-slate-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

const describedBy = (id, error, hint) => (error ? `${id}-error` : hint ? `${id}-hint` : undefined);
const errCls = (error) => (error ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15' : '');

export function Input({ label, hint, error, required, className = '', icon: Icon, ...props }) {
  const id = useId();
  return (
    <Wrapper id={id} label={label} hint={hint} error={error} required={required}>
      <div className="relative">
        {Icon && <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />}
        <input id={id} required={required} aria-invalid={!!error} aria-describedby={describedBy(id, error, hint)} className={`field-base ${Icon ? 'pl-10' : ''} ${errCls(error)} ${className}`} {...props} />
      </div>
    </Wrapper>
  );
}

/** Password input with an accessible show / hide toggle. */
export function PasswordInput({ label, hint, error, required, className = '', icon: Icon, ...props }) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  return (
    <Wrapper id={id} label={label} hint={hint} error={error} required={required}>
      <div className="relative">
        {Icon && <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />}
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          required={required}
          aria-invalid={!!error}
          aria-describedby={describedBy(id, error, hint)}
          className={`field-base pr-11 ${Icon ? 'pl-10' : ''} ${errCls(error)} ${className}`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute right-1.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-md text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
    </Wrapper>
  );
}

export function Textarea({ label, hint, error, required, maxLength, value = '', className = '', ...props }) {
  const id = useId();
  const counter = maxLength ? (
    <span className={`text-[11px] tabular ${value.length > maxLength * 0.95 ? 'text-amber-700' : 'text-slate-500'}`}>
      {value.length.toLocaleString()} / {maxLength.toLocaleString()}
    </span>
  ) : null;
  return (
    <Wrapper id={id} label={label} hint={hint} error={error} required={required} counter={counter}>
      <textarea
        id={id}
        required={required}
        maxLength={maxLength}
        value={value}
        aria-invalid={!!error}
        aria-describedby={describedBy(id, error, hint)}
        className={`field-base min-h-32 resize-y leading-relaxed ${errCls(error)} ${className}`}
        {...props}
      />
    </Wrapper>
  );
}

const CHEVRON =
  "bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2214%22 height=%2214%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%2394a3b8%22 stroke-width=%222%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[right_0.85rem_center] bg-no-repeat";

export function Select({ label, hint, error, required, options, className = '', ...props }) {
  const id = useId();
  return (
    <Wrapper id={id} label={label} hint={hint} error={error} required={required}>
      <select id={id} required={required} className={`field-base cursor-pointer appearance-none pr-9 ${CHEVRON} ${className}`} {...props}>
        {options.map((o) => (
          <option key={o.value} value={o.value} >
            {o.label}
          </option>
        ))}
      </select>
    </Wrapper>
  );
}

/** Option cards used as an accessible radio group (supports an optional description). */
export function Segmented({ label, options, value, onChange, name, columns = 'sm:grid-cols-4' }) {
  const id = useId();
  return (
    <fieldset>
      <legend id={id} className="mb-2 text-[13px] font-medium text-slate-800">
        {label}
      </legend>
      <div role="radiogroup" aria-labelledby={id} className={`grid grid-cols-2 gap-2 ${columns}`}>
        {options.map((o) => {
          const active = o.value === value;
          const Icon = o.icon;
          return (
            <label
              key={o.value}
              className={`relative flex cursor-pointer flex-col gap-1 rounded-[11px] border px-3.5 py-3 text-left transition-[border-color,background-color,box-shadow] focus-within:ring-4 focus-within:ring-brand-500/15 ${active ? 'border-brand-500 bg-brand-50/70 shadow-[inset_0_0_0_1px_var(--color-brand-500)]' : 'border-slate-200 bg-white hover:border-slate-300'}`}
            >
              <input type="radio" className="sr-only" name={name} value={o.value} checked={active} onChange={() => onChange(o.value)} />
              <span className={`flex items-center gap-2 text-[13.5px] font-medium ${active ? 'text-brand-800' : 'text-slate-800'}`}>
                {Icon && <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-brand-600' : 'text-slate-400'}`} strokeWidth={1.8} aria-hidden />}
                {o.label}
              </span>
              {o.description && <span className={`text-[12px] leading-snug ${active ? 'text-brand-700/80' : 'text-slate-500'}`}>{o.description}</span>}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
