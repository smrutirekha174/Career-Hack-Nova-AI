/** Lightweight CSS tooltip: shows on hover and keyboard focus. */
export default function Tooltip({ label, children, side = 'top' }) {
  const pos = side === 'bottom' ? 'top-full mt-2' : side === 'right' ? 'left-full top-1/2 ml-2 -translate-y-1/2' : 'bottom-full mb-2';
  const center = side === 'right' ? '' : 'left-1/2 -translate-x-1/2';
  return (
    <span className="group/tt relative inline-flex">
      {children}
      <span role="tooltip" className={`pointer-events-none absolute z-50 whitespace-nowrap rounded-md border border-white/10 bg-ink-700 px-2 py-1 text-[11.5px] font-medium text-slate-200 opacity-0 shadow-lg transition-opacity duration-150 group-hover/tt:opacity-100 group-focus-within/tt:opacity-100 ${pos} ${center}`}>
        {label}
      </span>
    </span>
  );
}
