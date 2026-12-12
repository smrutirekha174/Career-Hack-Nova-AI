import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, FileSearch, Wand2, MessagesSquare, ShieldCheck, FileDown, LineChart, Menu, X, Upload, Sparkles, Target,
  CheckCircle2, Lock, BadgeCheck, GraduationCap,
} from 'lucide-react';
import Logo from '../components/Logo';
import ProductPreview from '../components/landing/ProductPreview';
import { IconTile } from '../components/ui/Card';
import { useAuth } from '../context/AuthContext';

const NAV = [
  ['Features', '#features'],
  ['How it works', '#how-it-works'],
  ['About', '#about'],
];

const FEATURES = [
  {
    icon: FileSearch,
    tone: 'brand',
    title: 'AI Resume Analyzer',
    text: 'Upload a PDF or DOCX and get a scored, section-by-section review grounded in what your resume actually says.',
    points: ['Overall & ATS compatibility scores', 'Weak bullets rewritten with your facts', 'Prioritized, actionable fixes'],
  },
  {
    icon: Wand2,
    tone: 'sky',
    title: 'Resume Tailor',
    text: 'Paste any job description. Get a tailored draft, a match score and a keyword gap analysis — then export an ATS-friendly PDF.',
    points: ['Matched vs. missing keywords', 'Editable tailored draft', 'Never invents experience or skills'],
  },
  {
    icon: MessagesSquare,
    tone: 'green',
    title: 'Mock Interview Coach',
    text: 'HR, technical, behavioral or mixed interviews at your level. Answer one question at a time and get coached on what you wrote.',
    points: ['Per-answer scores & missing points', 'An improved version of your answer', 'Final readiness report'],
  },
];

const STEPS = [
  { icon: Upload, title: 'Upload your resume', text: 'PDF or DOCX. Files are read in memory and never stored.' },
  { icon: Sparkles, title: 'Get AI insights', text: 'Analyze, tailor to a job description, and see exactly what to fix.' },
  { icon: Target, title: 'Practice & improve', text: 'Rehearse realistic interviews and track your scores over time.' },
];

const BENEFITS = [
  { icon: BadgeCheck, title: 'Truthful by design', text: 'Gaps are flagged for your verification — never silently added.' },
  { icon: FileDown, title: 'ATS-friendly export', text: 'Clean, single-column, text-based PDF ready to submit.' },
  { icon: Lock, title: 'Private by default', text: 'Secure sessions, your data is visible only to you.' },
  { icon: LineChart, title: 'Measurable progress', text: 'Score history and attempt-by-attempt comparisons.' },
];

function Nav({ authed }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.05] bg-ink-900/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" aria-label="CareerPilot AI home">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {NAV.map(([label, href]) => (
            <a key={href} href={href} className="rounded-lg px-3 py-2 text-[13.5px] text-slate-400 transition hover:text-white">
              {label}
            </a>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          {authed ? (
            <Link to="/dashboard" className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-brand-500 px-4 text-[13.5px] font-medium text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.18)] hover:bg-brand-400">
              Open dashboard <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          ) : (
            <>
              <Link to="/login" className="rounded-[10px] px-3.5 py-2 text-[13.5px] font-medium text-slate-300 transition hover:text-white">
                Log in
              </Link>
              <Link to="/register" className="inline-flex h-9 items-center rounded-[10px] bg-brand-500 px-4 text-[13.5px] font-medium text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_8px_24px_-8px_rgb(124_102_245/0.7)] hover:bg-brand-400">
                Get started
              </Link>
            </>
          )}
        </div>
        <button className="grid h-9 w-9 place-items-center rounded-lg text-slate-300 hover:bg-white/[0.06] md:hidden" onClick={() => setOpen((o) => !o)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}>
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open && (
        <div className="border-t border-white/[0.06] px-4 pb-4 pt-2 md:hidden animate-fade-in">
          {NAV.map(([label, href]) => (
            <a key={href} href={href} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm text-slate-300 hover:bg-white/[0.05]">
              {label}
            </a>
          ))}
          <div className="mt-3 grid grid-cols-2 gap-2">
            {authed ? (
              <Link to="/dashboard" className="col-span-2 rounded-[10px] bg-brand-500 py-2.5 text-center text-sm font-medium text-white">
                Open dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="rounded-[10px] border border-white/10 py-2.5 text-center text-sm font-medium text-slate-200">
                  Log in
                </Link>
                <Link to="/register" className="rounded-[10px] bg-brand-500 py-2.5 text-center text-sm font-medium text-white">
                  Get started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

function SectionHeading({ eyebrow, title, text }) {
  return (
    <div className="mx-auto mb-12 max-w-2xl text-center">
      <p className="eyebrow mb-3 text-brand-300/80">{eyebrow}</p>
      <h2 className="text-3xl font-semibold leading-tight sm:text-4xl">{title}</h2>
      {text && <p className="mt-4 text-[15px] leading-relaxed text-slate-400">{text}</p>}
    </div>
  );
}

export default function LandingPage() {
  const { status } = useAuth();
  const authed = status === 'authenticated';
  const to = (path) => (authed ? path : '/register');

  return (
    <div className="min-h-screen overflow-x-hidden">
      <Nav authed={authed} />

      {/* Hero */}
      <section className="relative">
        <div className="bg-grid pointer-events-none absolute inset-x-0 top-0 h-[560px] opacity-70" />
        <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-16 text-center sm:px-6 sm:pt-24">
          <a href="#features" className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] py-1 pl-1 pr-3 text-[12.5px] text-slate-300 transition hover:border-white/[0.16] animate-fade-in">
            <span className="rounded-full bg-brand-500/20 px-2 py-0.5 text-[11px] font-medium text-brand-200">New</span>
            AI interview coaching, grounded in your answers
            <ArrowRight className="h-3.5 w-3.5 text-slate-500" aria-hidden />
          </a>
          <h1 className="mx-auto mt-7 max-w-4xl text-[40px] font-semibold leading-[1.05] tracking-[-0.035em] sm:text-6xl lg:text-[68px] animate-slide-up">
            Your resume, sharpened.
            <br />
            <span className="text-gradient">Your interview, rehearsed.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-lg animate-slide-up [animation-delay:80ms]">
            CareerPilot AI analyzes your resume, tailors it to any job description, and coaches you through realistic mock interviews — without ever inventing a single fact.
          </p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row animate-slide-up [animation-delay:140ms]">
            <Link to={to('/tailor')} className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-500 px-6 text-[15px] font-medium text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_12px_32px_-10px_rgb(124_102_245/0.8)] transition hover:bg-brand-400 sm:w-auto">
              Build my resume <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link to={to('/interview')} className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.03] px-6 text-[15px] font-medium text-slate-100 transition hover:border-white/[0.18] hover:bg-white/[0.06] sm:w-auto">
              <MessagesSquare className="h-4 w-4 text-brand-300" aria-hidden /> Try mock interview
            </Link>
          </div>
          <ul className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[13px] text-slate-500">
            {['Free to use', 'PDF & DOCX supported', 'Powered by Google Gemini'].map((t) => (
              <li key={t} className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400/80" aria-hidden /> {t}
              </li>
            ))}
          </ul>
          <div className="mt-16 animate-slide-up [animation-delay:200ms]">
            <ProductPreview />
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="scroll-mt-20 border-t border-white/[0.05] py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading eyebrow="Features" title="Three AI tools. One honest career coach." text="Everything you need to go from a generic resume to interview-ready — each powered by real AI analysis of your own content." />
          <div className="grid gap-5 md:grid-cols-3">
            {FEATURES.map(({ icon, tone, title, text, points }) => (
              <article key={title} className="surface group p-6 transition-[border-color,transform] duration-200 hover:-translate-y-1 hover:border-white/[0.14]">
                <IconTile icon={icon} tone={tone} size="lg" />
                <h3 className="mt-5 text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{text}</p>
                <ul className="mt-5 space-y-2 border-t border-white/[0.06] pt-5">
                  {points.map((p) => (
                    <li key={p} className="flex items-start gap-2 text-[13px] text-slate-300">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-300" aria-hidden /> {p}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="scroll-mt-20 border-t border-white/[0.05] bg-ink-950/40 py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading eyebrow="How it works" title="From upload to offer-ready in three steps" />
          <ol className="relative grid gap-5 md:grid-cols-3">
            <div className="absolute left-[16%] right-[16%] top-7 hidden h-px bg-gradient-to-r from-transparent via-brand-400/40 to-transparent md:block" aria-hidden />
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="relative text-center">
                <span className="relative mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-white/[0.1] bg-ink-800 text-brand-300 shadow-[0_0_40px_-12px_rgb(124_102_245/0.8)]">
                  <Icon className="h-6 w-6" aria-hidden />
                  <span className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-brand-500 text-[11px] font-semibold text-white">{i + 1}</span>
                </span>
                <h3 className="mt-5 text-base font-semibold">{title}</h3>
                <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-slate-400">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Benefits + About */}
      <section id="about" className="scroll-mt-20 border-t border-white/[0.05] py-24">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-5 lg:items-center">
          <div className="lg:col-span-2">
            <p className="eyebrow mb-3 text-brand-300/80">About</p>
            <h2 className="text-3xl font-semibold leading-tight sm:text-4xl">Built for students who want feedback they can trust.</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-slate-400">
              CareerPilot AI was built as the final capstone project of the USBM × Mohs10 AI training program. Every insight comes from a live Gemini analysis of your own resume or answers — there are no canned results, and the tailoring engine is explicitly forbidden from fabricating experience.
            </p>
            <div className="mt-6 flex items-center gap-3 text-sm text-slate-400">
              <IconTile icon={GraduationCap} tone="slate" />
              Cohort 1 · Final AI Capstone
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-3">
            {BENEFITS.map(({ icon, title, text }) => (
              <div key={title} className="surface p-5">
                <IconTile icon={icon} tone="brand" size="sm" />
                <h3 className="mt-4 text-[15px] font-semibold">{title}</h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate-400">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-4 pb-24 sm:px-6">
        <div className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-brand-600/30 via-ink-800 to-ink-850 px-6 py-14 text-center sm:px-12">
          <div className="bg-grid pointer-events-none absolute inset-0 opacity-50" />
          <div className="absolute -top-24 left-1/2 h-48 w-96 -translate-x-1/2 rounded-full bg-brand-500/30 blur-3xl" />
          <h2 className="relative text-3xl font-semibold sm:text-4xl">Walk into your next interview prepared.</h2>
          <p className="relative mx-auto mt-4 max-w-xl text-slate-400">Create a free account and get your first AI resume report in under a minute.</p>
          <div className="relative mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to={authed ? '/analyzer' : '/register'} className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 text-[15px] font-medium text-ink-900 transition hover:bg-slate-200">
              {authed ? 'Analyze my resume' : 'Get started free'} <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/[0.06]">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div>
            <Logo />
            <p className="mt-3 max-w-sm text-[13px] text-slate-500">AI Resume Tailor & Mock Interview Coach · Cohort 1: USBM × Mohs10 Capstone</p>
          </div>
          <nav className="flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-slate-400" aria-label="Footer">
            {NAV.map(([label, href]) => (
              <a key={href} href={href} className="hover:text-white">
                {label}
              </a>
            ))}
            <Link to={authed ? '/dashboard' : '/login'} className="hover:text-white">
              {authed ? 'Dashboard' : 'Log in'}
            </Link>
          </nav>
        </div>
        <div className="border-t border-white/[0.05] py-5 text-center text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden /> Uploaded files are processed in memory and never stored.
          </span>
        </div>
      </footer>
    </div>
  );
}
