import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { LayoutDashboard, FileSearch, Wand2, MessagesSquare, History, Menu, X, Plus, Lock } from 'lucide-react';
import Logo from '../components/Logo';
import ProfileMenu from '../components/ProfileMenu';
import Button from '../components/ui/Button';

const NAV = [
  {
    heading: 'Workspace',
    items: [
      { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
      { to: '/history', label: 'History', icon: History },
    ],
  },
  {
    heading: 'Tools',
    items: [
      { to: '/analyzer', label: 'Resume Analyzer', icon: FileSearch, n: '01' },
      { to: '/tailor', label: 'Resume Tailor', icon: Wand2, n: '02' },
      { to: '/interview', label: 'Mock Interview', icon: MessagesSquare, n: '03' },
    ],
  },
];

const TITLES = {
  '/dashboard': 'Overview',
  '/history': 'History',
  '/analyzer': 'Resume Analyzer',
  '/tailor': 'Resume Tailor',
  '/interview': 'Mock Interview',
};

function Sidebar({ onNavigate }) {
  return (
    <div className="flex h-full flex-col bg-navy-900">
      <Link to="/dashboard" onClick={onNavigate} className="flex h-[72px] shrink-0 items-center px-5" aria-label="CareerPilot overview">
        <Logo tone="light" />
      </Link>
      <nav className="flex-1 space-y-7 overflow-y-auto px-3 pt-4" aria-label="Main">
        {NAV.map((group) => (
          <div key={group.heading}>
            <p className="mb-2 px-3 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-navy-500">{group.heading}</p>
            <ul className="space-y-0.5">
              {group.items.map(({ to, label, icon: Icon, n }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      `group relative flex h-10 items-center gap-3 rounded-[10px] px-3 text-[13.5px] transition-colors ${isActive ? 'bg-white/[0.08] font-medium text-white' : 'text-navy-300 hover:bg-white/[0.04] hover:text-white'}`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && <span className="absolute -left-3 top-2 bottom-2 w-[3px] rounded-r-full bg-brand-400" aria-hidden />}
                        <Icon className={`h-[18px] w-[18px] shrink-0 ${isActive ? 'text-brand-300' : 'text-navy-400 group-hover:text-navy-200'}`} strokeWidth={1.7} aria-hidden />
                        <span className="flex-1">{label}</span>
                        {n && <span className={`tabular text-[11px] ${isActive ? 'text-navy-300' : 'text-navy-600'}`}>{n}</span>}
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="shrink-0 px-3 pb-3">
        <p className="mb-3 flex items-start gap-2 px-3 text-[11.5px] leading-snug text-navy-400">
          <Lock className="mt-0.5 h-3 w-3 shrink-0" aria-hidden />
          Resume files are read in memory and never stored.
        </p>
        <div className="border-t border-white/[0.07] pt-3">
          <ProfileMenu variant="sidebar" />
        </div>
      </div>
    </div>
  );
}

export default function AppLayout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const section = TITLES[`/${pathname.split('/')[1]}`] || 'Workspace';

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <div className="min-h-screen lg:pl-[252px]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[252px] lg:block">
        <Sidebar />
      </aside>

      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-paper/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1240px] items-center gap-3 px-4 sm:px-6 lg:px-12">
          <button onClick={() => setOpen(true)} className="-ml-1 grid h-9 w-9 place-items-center rounded-lg text-slate-600 hover:bg-slate-900/[0.05] lg:hidden" aria-label="Open navigation" aria-expanded={open}>
            <Menu className="h-5 w-5" />
          </button>
          <Link to="/dashboard" className="lg:hidden" aria-label="CareerPilot overview">
            <Logo compact />
          </Link>
          <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-2 text-[13px] sm:flex">
            <span className="text-slate-400 max-lg:hidden">CareerPilot</span>
            <span className="text-slate-300 max-lg:hidden" aria-hidden>/</span>
            <span className="truncate font-medium text-slate-800">{section}</span>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            {!pathname.startsWith('/interview') && (
              <Button as={Link} to="/interview" variant="secondary" size="sm" icon={Plus} className="max-sm:hidden">
                New interview
              </Button>
            )}
            <div className="lg:hidden">
              <ProfileMenu />
            </div>
          </div>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <div className="absolute inset-0 bg-navy-950/40 animate-fade-in" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-[272px] shadow-2xl animate-fade-in">
            <button onClick={() => setOpen(false)} className="absolute right-3 top-5 z-10 grid h-8 w-8 place-items-center rounded-lg text-navy-300 hover:bg-white/10 hover:text-white" aria-label="Close navigation">
              <X className="h-4 w-4" />
            </button>
            <Sidebar onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      <main className="mx-auto max-w-[1240px] px-4 pb-20 pt-8 sm:px-6 lg:px-12 lg:pt-12">
        <Outlet />
      </main>
    </div>
  );
}

/**
 * Page masthead: small eyebrow, serif title, description and right-aligned actions, closed by a hairline.
 */
export function PageHeader({ title, description, actions, eyebrow, meta, art }) {
  return (
    <header className={`mb-8 flex flex-col gap-5 border-b border-slate-200 sm:flex-row sm:justify-between ${art ? 'pb-0 sm:items-end' : 'pb-7 sm:items-end'}`}>
      <div className="min-w-0">
        {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
        <h1 className="display text-[32px] leading-[1.1] sm:text-[38px]">{title}</h1>
        {description && <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-slate-500">{description}</p>}
        {meta && <div className="mt-3">{meta}</div>}
        {art && <div className="h-7" aria-hidden />}
      </div>
      {actions && <div className={`flex shrink-0 flex-wrap gap-2 ${art ? 'pb-7' : ''}`}>{actions}</div>}
      {art && !actions && <div className="-mb-px hidden w-[300px] shrink-0 overflow-hidden rounded-t-[18px] md:block lg:w-[340px] [&>svg]:block [&>svg]:h-auto [&>svg]:w-full [&>svg]:translate-y-[18px]">{art}</div>}
    </header>
  );
}
