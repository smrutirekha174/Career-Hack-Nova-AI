import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronsUpDown, ChevronDown, LayoutDashboard, History, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const initials = (name) =>
  (name || '?')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

export function Avatar({ name, size = 'h-8 w-8 text-[12px]', tone = 'light' }) {
  const cls = tone === 'dark' ? 'bg-brand-500 text-white' : 'bg-navy-900 text-white';
  return (
    <span className={`grid shrink-0 place-items-center rounded-full font-semibold tracking-wide ${cls} ${size}`} aria-hidden>
      {initials(name)}
    </span>
  );
}

/**
 * Account menu (click / keyboard accessible, closes on outside click and Escape).
 * `variant="sidebar"` renders the full-width control at the bottom of the navy sidebar; the menu opens upward.
 */
export default function ProfileMenu({ variant = 'header' }) {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const sidebar = variant === 'sidebar';

  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const handleLogout = async () => {
    setOpen(false);
    await logout();
    toast.info('You have been logged out');
    navigate('/login', { replace: true });
  };

  const item = 'flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-[13.5px] text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900';

  return (
    <div className="relative" ref={ref}>
      {sidebar ? (
        <button
          onClick={() => setOpen((o) => !o)}
          className={`flex w-full items-center gap-3 rounded-[10px] px-2.5 py-2 text-left transition-colors hover:bg-white/[0.06] ${open ? 'bg-white/[0.06]' : ''}`}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label="Account menu"
        >
          <Avatar name={user?.name} tone="dark" />
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block truncate text-[13px] font-medium text-white">{user?.name}</span>
            <span className="block truncate text-[11.5px] text-navy-400">{user?.email}</span>
          </span>
          <ChevronsUpDown className="h-4 w-4 shrink-0 text-navy-400" aria-hidden />
        </button>
      ) : (
        <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-1.5 rounded-full p-0.5 pr-1.5 transition-colors hover:bg-slate-900/[0.05]" aria-haspopup="menu" aria-expanded={open} aria-label="Account menu">
          <Avatar name={user?.name} />
          <ChevronDown className={`h-3.5 w-3.5 text-slate-500 transition ${open ? 'rotate-180' : ''}`} aria-hidden />
        </button>
      )}
      {open && (
        <div role="menu" className={`surface-raised absolute z-50 w-64 p-1.5 animate-scale-in ${sidebar ? 'bottom-full left-0 mb-2' : 'right-0 mt-2'}`}>
          <div className="flex items-center gap-3 px-2.5 py-2.5">
            <Avatar name={user?.name} />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-slate-900">{user?.name}</p>
              <p className="truncate text-xs text-slate-500">{user?.email}</p>
            </div>
          </div>
          <div className="my-1.5 h-px bg-slate-100" />
          <Link role="menuitem" to="/dashboard" className={item} onClick={() => setOpen(false)}>
            <LayoutDashboard className="h-4 w-4 text-slate-500" aria-hidden /> Dashboard
          </Link>
          <Link role="menuitem" to="/history" className={item} onClick={() => setOpen(false)}>
            <History className="h-4 w-4 text-slate-500" aria-hidden /> History
          </Link>
          <div className="my-1.5 h-px bg-slate-100" />
          <button role="menuitem" onClick={handleLogout} className={`${item} hover:!text-red-700`}>
            <LogOut className="h-4 w-4 text-slate-500" aria-hidden /> Log out
          </button>
        </div>
      )}
    </div>
  );
}
