import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronDown, LayoutDashboard, History, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function Avatar({ name, size = 'h-8 w-8 text-[13px]' }) {
  return (
    <span className={`grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-400 to-sky-soft font-semibold text-ink-950 ${size}`} aria-hidden>
      {name?.trim()?.[0]?.toUpperCase() || '?'}
    </span>
  );
}

/** Top-bar profile dropdown (click / keyboard accessible, closes on outside click and Escape). */
export default function ProfileMenu() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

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

  const item = 'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] text-slate-300 transition hover:bg-white/[0.06] hover:text-white';

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-2 rounded-xl py-1 pl-1 pr-2 transition hover:bg-white/[0.05]" aria-haspopup="menu" aria-expanded={open} aria-label="Account menu">
        <Avatar name={user?.name} />
        <span className="hidden text-left leading-tight md:block">
          <span className="block max-w-36 truncate text-[13px] font-medium text-slate-100">{user?.name}</span>
          <span className="block max-w-36 truncate text-[11px] text-slate-500">{user?.email}</span>
        </span>
        <ChevronDown className={`h-3.5 w-3.5 text-slate-500 transition ${open ? 'rotate-180' : ''}`} aria-hidden />
      </button>
      {open && (
        <div role="menu" className="surface-raised absolute right-0 z-50 mt-2 w-60 p-1.5 animate-scale-in origin-top-right">
          <div className="flex items-center gap-3 px-2.5 py-2.5">
            <Avatar name={user?.name} size="h-9 w-9 text-sm" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-slate-100">{user?.name}</p>
              <p className="truncate text-xs text-slate-500">{user?.email}</p>
            </div>
          </div>
          <div className="my-1 h-px bg-white/[0.07]" />
          <Link role="menuitem" to="/dashboard" className={item} onClick={() => setOpen(false)}>
            <LayoutDashboard className="h-4 w-4 text-slate-500" aria-hidden /> Dashboard
          </Link>
          <Link role="menuitem" to="/history" className={item} onClick={() => setOpen(false)}>
            <History className="h-4 w-4 text-slate-500" aria-hidden /> History
          </Link>
          <div className="my-1 h-px bg-white/[0.07]" />
          <button role="menuitem" onClick={handleLogout} className={`${item} hover:!text-rose-300`}>
            <LogOut className="h-4 w-4 text-slate-500" aria-hidden /> Log out
          </button>
        </div>
      )}
    </div>
  );
}
