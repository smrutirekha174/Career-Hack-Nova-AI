import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { LayoutDashboard, FileSearch, Wand2, MessagesSquare, History, Menu, X, Plus, ShieldCheck } from 'lucide-react';
import Logo from '../components/Logo';
import ProfileMenu from '../components/ProfileMenu';

const NAV = [
  {
    heading: null,
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/history', label: 'History', icon: History },
    ],
  },
  {
    heading: 'Tools',
    items: [
      { to: '/analyzer', label: 'Resume Analyzer', icon: FileSearch },
      { to: '/tailor', label: 'Resume Tailor', icon: Wand2 },
      { to: '/interview', label: 'Mock Interview', icon: MessagesSquare },
    ],
  },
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
      <Link to="/dashboard" onClick={onNavigate} className="flex h-16 items-center px-5" aria-label="CareerPilot dashboard">
        <Logo />
      </Link>
      <nav className="flex-1 space-y-6 px-3 pt-2" aria-label="Main">
        {NAV.map((group, gi) => (
          <div key={gi}>
            {group.heading && <p className="mb-1.5 px-3 text-[11.5px] font-medium text-slate-400">{group.heading}</p>}
            <ul className="space-y-0.5">
              {group.items.map(({ to, label, icon: Icon }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      `group flex h-9 items-center gap-3 rounded-lg px-3 text-[13.5px] transition-colors ${isActive ? 'bg-brand-50 font-medium text-brand-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon className={`h-[18px] w-[18px] shrink-0 ${isActive ? 'text-brand-600' : 'text-slate-400 group-hover:text-slate-600'}`} strokeWidth={1.8} aria-hidden />
                        {label}
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="m-3 flex gap-2.5 rounded-lg bg-slate-50 px-3 py-3 text-[12px] leading-snug text-slate-500">
        <ShieldCheck className="mt-px h-4 w-4 shrink-0 text-slate-400" aria-hidden />
        Resume files are processed in memory and never stored.
      </div>
    </div>
  );
}

export default function AppLayout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const section = TITLES[`/${pathname.split('/')[1]}`] || 'Workspace';

  return (
    <div className="min-h-screen lg:pl-60">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 border-r border-slate-200 bg-white lg:block">
        <Sidebar />
      </aside>

      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[1180px] items-center gap-3 px-4 sm:px-6 lg:px-10">
          <button onClick={() => setOpen(true)} className="-ml-1 grid h-9 w-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 lg:hidden" aria-label="Open navigation" aria-expanded={open}>
            <Menu className="h-5 w-5" />
          </button>
          <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-[13.5px]">
            <span className="hidden text-slate-400 sm:inline">Workspace</span>
            <span className="hidden text-slate-300 sm:inline">/</span>
            <span className="truncate font-medium text-slate-900">{section}</span>
          </nav>
          <div className="ml-auto flex items-center gap-3">
            {pathname !== '/interview' && (
              <>
                <Link to="/interview" className="hidden h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-[13px] font-medium text-slate-700 shadow-[0_1px_2px_rgb(16_24_40/0.05)] transition-colors hover:bg-slate-50 sm:inline-flex">
                  <Plus className="h-4 w-4 text-slate-500" aria-hidden /> New interview
                </Link>
                <span className="hidden h-6 w-px bg-slate-200 sm:block" aria-hidden />
              </>
            )}
            <ProfileMenu />
          </div>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <div className="absolute inset-0 bg-slate-900/20" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64 border-r border-slate-200 bg-white shadow-xl">
            <button onClick={() => setOpen(false)} className="absolute right-3 top-4 grid h-8 w-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100" aria-label="Close navigation">
              <X className="h-4 w-4" />
            </button>
            <Sidebar onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      <main className="mx-auto max-w-[1180px] px-4 pb-16 pt-8 sm:px-6 lg:px-10 lg:pt-10">
        <Outlet />
      </main>
    </div>
  );
}

/** Page title block. `eyebrow` is small context text above the title; `actions` align right. */
export function PageHeader({ title, description, actions, eyebrow }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && <p className="mb-1.5 text-[13px] text-slate-500">{eyebrow}</p>}
        <h1 className="text-[26px] font-semibold leading-tight">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-[14.5px] text-slate-500">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
