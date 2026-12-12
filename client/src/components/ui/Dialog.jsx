import { useEffect, useRef } from 'react';
import { AlertTriangle } from 'lucide-react';
import Button from './Button';

/**
 * Accessible confirmation modal (replaces window.confirm).
 * Closes on Escape / backdrop click, traps initial focus on the cancel button.
 */
export function ConfirmDialog({ open, title, description, confirmLabel = 'Confirm', tone = 'danger', loading = false, onConfirm, onCancel }) {
  const cancelRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const prev = document.activeElement;
    cancelRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && !loading && onCancel();
    document.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      prev?.focus?.();
    };
  }, [open, loading, onCancel]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] grid place-items-center p-4" role="presentation">
      <div className="absolute inset-0 bg-ink-950/70 backdrop-blur-sm animate-fade-in" onClick={() => !loading && onCancel()} />
      <div role="alertdialog" aria-modal="true" aria-labelledby="dlg-title" aria-describedby="dlg-desc" className="surface-raised relative w-full max-w-sm p-6 animate-scale-in">
        <span className={`mb-4 grid h-10 w-10 place-items-center rounded-xl ring-1 ring-inset ${tone === 'danger' ? 'bg-rose-500/10 text-rose-300 ring-rose-400/20' : 'bg-brand-500/10 text-brand-300 ring-brand-400/20'}`}>
          <AlertTriangle className="h-5 w-5" aria-hidden />
        </span>
        <h2 id="dlg-title" className="text-base font-semibold">
          {title}
        </h2>
        <p id="dlg-desc" className="mt-1.5 text-sm text-slate-400">
          {description}
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button ref={cancelRef} variant="secondary" onClick={onCancel} disabled={loading}>
            Cancel
          </Button>
          <Button variant={tone === 'danger' ? 'danger' : 'primary'} loading={loading} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
