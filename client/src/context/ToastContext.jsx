import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

const STYLES = {
  success: { icon: CheckCircle2, cls: 'text-emerald-300', bar: 'bg-emerald-400' },
  error: { icon: AlertTriangle, cls: 'text-rose-300', bar: 'bg-rose-400' },
  info: { icon: Info, cls: 'text-brand-300', bar: 'bg-brand-400' },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const idRef = useRef(0);

  const dismiss = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  const push = useCallback(
    (type, message, ms = 4500) => {
      const id = ++idRef.current;
      setToasts((t) => [...t.slice(-3), { id, type, message }]);
      setTimeout(() => dismiss(id), ms);
    },
    [dismiss]
  );

  const api = useMemo(
    () => ({
      success: (m) => push('success', m),
      error: (m) => push('error', m, 6500),
      info: (m) => push('info', m),
    }),
    [push]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[100] flex flex-col items-center gap-2 px-4 sm:items-end sm:pr-6" aria-live="polite" role="status">
        {toasts.map(({ id, type, message }) => {
          const { icon: Icon, cls, bar } = STYLES[type];
          return (
            <div key={id} className={`pointer-events-auto relative flex w-full max-w-sm items-start gap-3 overflow-hidden rounded-xl border border-white/[0.1] bg-ink-800/95 py-3 pl-4 pr-3 shadow-2xl shadow-black/50 backdrop-blur-xl animate-slide-up ${cls}`}>
              <span className={`absolute inset-y-0 left-0 w-[3px] ${bar}`} aria-hidden />
              <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              <p className="flex-1 text-[13.5px] leading-snug text-slate-200">{message}</p>
              <button onClick={() => dismiss(id)} className="text-slate-500 hover:text-slate-200" aria-label="Dismiss notification">
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useToast = () => useContext(ToastContext);
