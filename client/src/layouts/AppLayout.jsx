import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, FileSearch, Wand2, MessagesSquare, History, LogOut, Menu, X, Plus } from 'lucide-react';
import Logo from '../components/Logo';
import ProfileMenu, { Avatar } from '../components/ProfileMenu';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Tooltip from '../components/ui/Tooltip';

const NAV = [
  {
    heading: 'Overview',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/history', label: 'History', icon: History },
    ],
  },
  {
    heading: 'AI tools',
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

function SidebarContent({ onNavigate }) {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.info('You have been logged out');
    navigate('/login', { replace: true });
  };

  return (
    <div className="flex h-full flex-col">
      <Link to="/dashboard" onClick={onNavigate} className="mx-3 mb-6 mt-4 rounded-xl px-2 py-1.5" aria-label="CareerPilot AI dashboard">
        <Logo />
      </Link>
      <nav className="flex-1 space-y-6 overflow-y-auto px-3" aria-label="Main">
        {NAV.map((group) => (
          <div key={group.heading}>
            <p className="eyebrow mb-1.5 px-3">{group.heading}</p>
            <ul className="space-y-0.5">
              {group.items.map(({ to, label, icon: Icon }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      `group relative flex items-center gap-3 rounded-[10px] px-3 py-2 text-[13.5px] font-medium transition-colors ${isActive ? 'bg-white/[0.06] text-white' : 'text-slate-400 hover:bg-white/[0.03] hover:text-slate-100'}`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && <span className="absolute -left-3 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-brand-400 shadow-[0_0_12px_rgb(155_135_255/0.8)]" />}
                        <Icon className={`h-[18px] w-[18px] transition-colors ${isActive ? 'text-brand-300' : 'text-slate-500 group-hover:text-slate-300'}`} aria-hidden />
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
      <div className="m-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5">
        <div className="flex items-center gap-2.5">
          <Avatar name={user?.name} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-medium text-slate-100">{user?.name}</p>
            <p className="truncate text-[11px] text-slate-500">{user?.email}</p>
          </div>
          <Tooltip label="Log out">
            <button onClick={handleLogout} className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 transition hover:bg-white/[0.06] hover:text-rose-300" aria-label="Log out">
              <LogOut className="h-4 w-4" />
            </button>
          </Tooltip>
        </div>
      </div>
    </div>
  );
}

export default function AppLayout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const section = TITLES[`/${pathname.split('/')[1]}`] || 'Workspace';

  return (
    <div className="min-h-screen lg:pl-[248px]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] border-r border-white/[0.06] bg-ink-950/70 backdrop-blur-xl lg:block">
        <SidebarContent />
      </aside>

      <header className="sticky top-0 z-20 border-b border-white/[0.06] bg-ink-900/75 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 sm:px-6 lg:px-10">
          <button onClick={() => setOpen(true)} className="-ml-1.5 grid h-9 w-9 place-items-center rounded-lg text-slate-300 hover:bg-white/[0.06] lg:hidden" aria-label="Open navigation" aria-expanded={open}>
            <Menu className="h-5 w-5" />
          </button>
          <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-[13px]">
            <span className="hidden text-slate-500 sm:inline">CareerPilot</span>
            <span className="hidden text-slate-600 sm:inline">/</span>
            <span className="truncate font-medium text-slate-200">{section}</span>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            {pathname !== '/interview' && (
              <Link to="/interview" className="hidden h-8 items-center gap-1.5 rounded-lg border border-white/[0.09] bg-white/[0.03] px-3 text-[13px] font-medium text-slate-200 transition hover:border-white/[0.16] hover:bg-white/[0.06] sm:inline-flex">
                <Plus className="h-3.5 w-3.5" aria-hidden /> New interview
              </Link>
            )}
            <ProfileMenu />
          </div>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <div className="absolute inset-0 bg-ink-950/70 backdrop-blur-sm animate-fade-in" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-[272px] border-r border-white/[0.08] bg-ink-900 shadow-2xl animate-slide-up">
            <button onClick={() => setOpen(false)} className="absolute right-3 top-5 grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-white/[0.06]" aria-label="Close navigation">
              <X className="h-4 w-4" />
            </button>
            <SidebarContent onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      <main key={pathname} className="mx-auto max-w-6xl px-4 py-7 animate-fade-in sm:px-6 lg:px-10 lg:py-9">
        <Outlet />
      </main>
    </div>
  );
}

export function PageHeader({ title, description, actions, eyebrow }) {
  return (
    <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && <p className="eyebrow mb-2 text-brand-300/80">{eyebrow}</p>}
        <h1 className="text-[26px] font-semibold leading-tight sm:text-[30px]">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-[14.5px] leading-relaxed text-slate-400">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
