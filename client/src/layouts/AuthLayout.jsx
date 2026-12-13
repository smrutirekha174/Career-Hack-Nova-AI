import { Link, Outlet } from 'react-router-dom';
import { Check, Lock } from 'lucide-react';
import Logo from '../components/Logo';
import { HeroArt, NavyOrbit } from '../components/art/Art';

const POINTS = ['A scored review of your resume, section by section', 'A version tailored to one job — reworded, never invented', 'Mock interviews with feedback on every answer'];

export default function AuthLayout() {
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      {/* Brand panel */}
      <aside className="relative isolate hidden flex-col justify-between gap-8 overflow-hidden bg-navy-900 px-12 py-10 text-navy-200 lg:flex xl:px-16">
        <NavyOrbit className="pointer-events-none absolute -right-40 -top-40 -z-10 h-[620px] w-[620px]" />
        <Link to="/" aria-label="CareerPilot home" className="self-start">
          <Logo tone="light" />
        </Link>
        <div className="max-w-md">
          <HeroArt className="-ml-6 mb-6 h-auto w-full max-w-[420px] [@media(max-height:860px)]:max-w-[300px] [@media(max-height:720px)]:hidden" />
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-navy-400">Career workspace</p>
          <h2 className="display mt-5 text-[40px] leading-[1.08] !text-white xl:text-[46px]">
            Walk into the interview <span className="italic text-brand-300">prepared.</span>
          </h2>
          <ul className="mt-8 space-y-3.5 border-t border-white/10 pt-7">
            {POINTS.map((p) => (
              <li key={p} className="flex items-start gap-3 text-[14.5px] leading-relaxed text-navy-200">
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-500/20 text-brand-300">
                  <Check className="h-3 w-3" strokeWidth={2.6} aria-hidden />
                </span>
                {p}
              </li>
            ))}
          </ul>
        </div>
        <p className="flex items-center gap-2 text-[12.5px] text-navy-400">
          <Lock className="h-3.5 w-3.5" aria-hidden /> Uploaded files are read in memory and never stored.
        </p>
      </aside>

      {/* Form */}
      <div className="flex min-h-screen flex-col">
        <header className="flex h-16 items-center px-6 lg:hidden">
          <Link to="/" aria-label="CareerPilot home">
            <Logo />
          </Link>
        </header>
        <main className="flex flex-1 items-center justify-center px-6 pb-16 pt-6 lg:py-16">
          <div className="w-full max-w-[400px]">
            <Outlet />
          </div>
        </main>
        <p className="px-6 pb-6 text-center text-[12px] text-slate-400 lg:hidden">Uploaded files are read in memory and never stored.</p>
      </div>
    </div>
  );
}
