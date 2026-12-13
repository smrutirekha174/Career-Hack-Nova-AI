import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { LayoutDashboard, FileSearch, Wand2, MessagesSquare, History, Menu, X, Plus } from 'lucide-react';
import Logo from '../components/Logo';
import ProfileMenu from '../components/ProfileMenu';

const NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/analyzer', label: 'Resume Analyzer', icon: FileSearch },
  { to: '/tailor', label: 'Resume Tailor', icon: Wand2 },
  { to: '/interview', label: 'Mock Interview', icon: MessagesSquare },
  { to: '/history', label: 'History', icon: History },
];

const TITLES = {
  '/dashboard': 'Dashboard',
  '/history': 'History',
  '/analyzer': 'Resume Analyzer',
  '/tailor': 'Resume Tailor',
  '/interview': 'Mock Interview',
};

function Sidebar({ onNavigate }) {
  return (
    <div className="flex h-full flex-col">
      <Link to="/dashboard" onClick={onNavigate} className="flex h-12 items-center px-4" aria-label="CareerPilot dashboard">
        <Logo />
      </Link>
      <nav className="flex-1 px-2 pt-2" aria-label="Main">
        <ul className="space-y-px">
          {NAV.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                onClick={onNavigate}
                className={({ isActive }) =>
                  `flex h-8 items-center gap-2.5 rounded-md px-2.5 text-[13.5px] transition-colors ${isActive ? 'bg-white/[0.07] font-medium text-zinc-50' : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100'}`
                }
              >
                <Icon className="h-4 w-4 shrink-0 opacity-80" aria-hidden />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <p className="px-4 pb-4 text-[11.5px] leading-snug text-zinc-600">Files are processed in memory and never stored.</p>
    </div>
  );
}

export default function AppLayout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const section = TITLES[`/${pathname.split('/')[1]}`] || 'Workspace';

  return (
    <div className="min-h-screen lg:pl-56">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-56 border-r border-white/[0.06] bg-ink-950 lg:block">
        <Sidebar />
      </aside>

      <header className="sticky top-0 z-20 border-b border-white/[0.06] bg-ink-900/95">
        <div className="mx-auto flex h-12 max-w-[1120px] items-center gap-3 px-4 sm:px-6 lg:px-8">
          <button onClick={() => setOpen(true)} className="-ml-1 grid h-8 w-8 place-items-center rounded-md text-zinc-400 hover:bg-white/[0.06] lg:hidden" aria-label="Open navigation" aria-expanded={open}>
            <Menu className="h-[18px] w-[18px]" />
          </button>
          <span className="truncate text-[13.5px] font-medium text-zinc-200">{section}</span>
          <div className="ml-auto flex items-center gap-2">
            {pathname !== '/interview' && (
              <Link to="/interview" className="hidden h-8 items-center gap-1.5 rounded-md border border-white/[0.1] px-2.5 text-[13px] text-zinc-300 transition-colors hover:bg-white/[0.05] sm:inline-flex">
                <Plus className="h-3.5 w-3.5" aria-hidden /> New interview
              </Link>
            )}
            <ProfileMenu />
          </div>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64 border-r border-white/[0.08] bg-ink-950">
            <button onClick={() => setOpen(false)} className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-md text-zinc-400 hover:bg-white/[0.06]" aria-label="Close navigation">
              <X className="h-4 w-4" />
            </button>
            <Sidebar onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      <main className="mx-auto max-w-[1120px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <Outlet />
      </main>
    </div>
  );
}

/** Page title block. `eyebrow` renders as small muted context text, `actions` align right. */
export function PageHeader({ title, description, actions, eyebrow }) {
  return (
    <div className="mb-6 flex flex-col gap-3 border-b border-white/[0.06] pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && <p className="mb-1 text-[12.5px] text-zinc-500">{eyebrow}</p>}
        <h1 className="text-[22px] font-semibold leading-tight">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-[13.5px] text-zinc-400">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
