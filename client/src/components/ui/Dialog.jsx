import { useEffect, useRef } from 'react';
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
      <div className="absolute inset-0 bg-slate-900/20 animate-fade-in" onClick={() => !loading && onCancel()} />
      <div role="alertdialog" aria-modal="true" aria-labelledby="dlg-title" aria-describedby="dlg-desc" className="surface-raised relative w-full max-w-sm p-5 animate-scale-in">
        <h2 id="dlg-title" className="text-[15px] font-semibold">
          {title}
        </h2>
        <p id="dlg-desc" className="mt-1.5 text-[13.5px] text-slate-600">
          {description}
        </p>
        <div className="mt-5 flex justify-end gap-2">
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
