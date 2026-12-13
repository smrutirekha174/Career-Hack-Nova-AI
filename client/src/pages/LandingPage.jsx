import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Menu, X, Check, ShieldCheck, Target, Lock } from 'lucide-react';
import Logo from '../components/Logo';
import Button from '../components/ui/Button';
import ProductPreview from '../components/landing/ProductPreview';
import { ToolArt, NavyOrbit, UploadArt, ReviewArt, PracticeArt, HeroArt } from '../components/art/Art';
import { TIPS, TipCard } from '../components/cards/TipCards';
import { useAuth } from '../context/AuthContext';

const NAV = [
  ['Toolkit', '#features'],
  ['How it works', '#how-it-works'],
  ['Principles', '#about'],
];

const FEATURES = [
  {
    title: 'Resume Analyzer',
    text: 'Upload a PDF or DOCX. You get an overall score, a breakdown by section and a prioritized list of fixes — each one tied to a specific line in your resume.',
    points: ['ATS compatibility check', 'Weak bullets with suggested rewrites', 'Missing information and skills'],
  },
  {
    title: 'Resume Tailor',
    text: 'Paste a job description. CareerPilot compares it with your resume, rewrites the wording and order for that role, and lists the requirements you don’t yet show.',
    points: ['Match score and keyword gaps', 'Editable draft with side-by-side comparison', 'Text-based PDF export'],
  },
  {
    title: 'Mock Interview',
    text: 'Choose the role, type, level and difficulty. Questions come one at a time; every answer gets specific feedback and a stronger version of what you wrote.',
    points: ['HR, technical, behavioral or mixed', 'Scores for relevance, clarity and accuracy', 'Final readiness report'],
  },
];

const STEPS = [
  ['Upload your resume', 'PDF or DOCX up to 5 MB. The text is extracted and shown to you before anything is analyzed.'],
  ['Review the analysis', 'Work through the recommendations, or tailor the resume to a specific job description.'],
  ['Practice the interview', 'Rehearse with questions for your target role and track your scores across attempts.'],
];

const PRINCIPLES = [
  ['Nothing is invented', 'The tailoring step may reword and reorder, but it never adds experience, skills, dates or employers. Gaps are listed separately for you to decide on.'],
  ['Feedback is specific', 'Every comment refers to your actual resume or answer. If a file can’t be read, you get an error — never a made-up score.'],
  ['Your data stays yours', 'Uploads are processed in memory and discarded. Saved reports are visible only to your account, and you can delete them at any time.'],
];

function Nav({ authed }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1160px] items-center gap-10 px-5 sm:px-8">
        <Link to="/" aria-label="CareerPilot home">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
          {NAV.map(([label, href]) => (
            <a key={href} href={href} className="text-[13.5px] text-slate-600 transition-colors hover:text-slate-900">
              {label}
            </a>
          ))}
        </nav>
        <div className="ml-auto hidden items-center gap-2 md:flex">
          {authed ? (
            <Button as={Link} to="/dashboard" variant="dark" size="sm" iconRight={ArrowRight}>
              Open workspace
            </Button>
          ) : (
            <>
              <Button as={Link} to="/login" variant="ghost" size="sm">
                Log in
              </Button>
              <Button as={Link} to="/register" variant="dark" size="sm">
                Get started
              </Button>
            </>
          )}
        </div>
        <button className="ml-auto grid h-9 w-9 place-items-center rounded-lg text-slate-700 hover:bg-slate-900/[0.05] md:hidden" onClick={() => setOpen((o) => !o)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}>
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open && (
        <div className="border-t border-slate-200 px-5 py-3 md:hidden">
          {NAV.map(([label, href]) => (
            <a key={href} href={href} onClick={() => setOpen(false)} className="block py-2.5 text-[15px] text-slate-700">
              {label}
            </a>
          ))}
          <div className="mt-2 flex gap-2 border-t border-slate-200 pt-3">
            <Button as={Link} to={authed ? '/dashboard' : '/login'} variant="secondary" className="flex-1">
              {authed ? 'Workspace' : 'Log in'}
            </Button>
            {!authed && (
              <Button as={Link} to="/register" variant="dark" className="flex-1">
                Get started
              </Button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export default function LandingPage() {
  const { status } = useAuth();
  const authed = status === 'authenticated';
  const to = (path) => (authed ? path : '/register');

  return (
    <div className="min-h-screen overflow-x-hidden">
      <Nav authed={authed} />

      <main>
        {/* Hero */}
        <section className="relative">
          <div className="mx-auto max-w-[1160px] px-5 pb-20 pt-16 sm:px-8 sm:pt-24">
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-end">
              <div>
                <p className="eyebrow">Resume review · Job tailoring · Interview practice</p>
                <h1 className="display mt-6 text-[44px] leading-[1.02] sm:text-[64px] lg:text-[76px]">
                  Your resume, <span className="italic text-brand-600">sharpened.</span>
                  <br />
                  Your interview, <span className="italic text-brand-600">rehearsed.</span>
                </h1>
              </div>
              <div className="lg:pb-3">
                <p className="text-[17px] leading-relaxed text-slate-600">
                  CareerPilot reviews your resume, rewrites it for a specific job without inventing anything, and runs mock interviews that coach you on what you actually said.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Button as={Link} to={to('/analyzer')} variant="dark" size="lg" iconRight={ArrowRight}>
                    {authed ? 'Analyze a resume' : 'Create free account'}
                  </Button>
                  <Button as={Link} to={to('/interview')} variant="secondary" size="lg">
                    Try a mock interview
                  </Button>
                </div>
                <p className="mt-5 text-[12.5px] text-slate-500">Free · PDF and DOCX · Files are read in memory, never stored</p>
              </div>
            </div>
          </div>
          <div className="relative">
            <div className="absolute inset-x-0 bottom-0 top-1/2 bg-navy-900" aria-hidden />
            <div className="relative mx-auto max-w-[1160px] px-5 sm:px-8">
              <div className="rounded-[26px] bg-white/50 p-2 ring-1 ring-slate-900/[0.06] backdrop-blur-sm sm:p-2.5">
                <ProductPreview />
              </div>
            </div>
          </div>
        </section>

        {/* Features on navy */}
        <section id="features" className="relative isolate scroll-mt-16 overflow-hidden bg-navy-900 text-navy-200">
          <NavyOrbit className="pointer-events-none absolute -right-48 top-10 -z-10 h-[640px] w-[640px] opacity-70" />
          <div className="mx-auto max-w-[1160px] px-5 pb-24 pt-20 sm:px-8">
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:items-end">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-navy-400">The toolkit</p>
                <h2 className="display mt-4 text-[34px] leading-tight !text-white sm:text-[42px]">Three tools, one source of truth: your resume.</h2>
              </div>
              <p className="text-[15px] leading-relaxed text-navy-300 lg:pb-2">Each tool reads the same document, so the analysis, the tailored draft and the interview questions all refer to what you’ve really done.</p>
            </div>
            <div className="mt-14 grid gap-12 md:-mx-8 md:grid-cols-3 md:gap-0 md:divide-x md:divide-white/10">
              {FEATURES.map(({ title, text, points }, i) => (
                <article key={title} className="md:px-8">
                  <ToolArt tool={['analyzer', 'tailor', 'interview'][i]} className="mb-7 block h-auto w-full rounded-[18px]" />
                  <span className="display-num text-[15px] text-brand-300">0{i + 1}</span>
                  <h3 className="display mt-3 text-[26px] !text-white">{title}</h3>
                  <p className="mt-3 text-[14px] leading-relaxed text-navy-300">{text}</p>
                  <ul className="mt-6 space-y-2.5 border-t border-white/10 pt-5">
                    {points.map((p) => (
                      <li key={p} className="flex items-start gap-2.5 text-[13.5px] text-navy-200">
                        <Check className="mt-[3px] h-3.5 w-3.5 shrink-0 text-brand-300" aria-hidden /> {p}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="scroll-mt-16">
          <div className="mx-auto max-w-[1160px] px-5 py-24 sm:px-8">
            <p className="eyebrow">How it works</p>
            <h2 className="display mt-4 max-w-xl text-[34px] leading-tight sm:text-[40px]">From upload to interview-ready in three steps.</h2>
            <ol className="mt-14 grid gap-6 md:grid-cols-3">
              {STEPS.map(([title, text], i) => {
                const StepArt = [UploadArt, ReviewArt, PracticeArt][i];
                return (
                  <li key={title} className="surface flex flex-col overflow-hidden">
                    <div className="p-2.5 pb-0">
                      <StepArt className="block h-auto w-full rounded-[10px]" />
                    </div>
                    <div className="flex items-start gap-4 p-6">
                      <span className="display-num grid h-10 w-10 shrink-0 place-items-center rounded-full bg-navy-900 text-[18px] text-white">{i + 1}</span>
                      <div>
                        <h3 className="text-[17px] font-semibold">{title}</h3>
                        <p className="mt-1.5 text-[14px] leading-relaxed text-slate-600">{text}</p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        {/* Principles */}
        <section id="about" className="scroll-mt-16 border-t border-slate-200 bg-white">
          <div className="mx-auto grid max-w-[1160px] gap-12 px-5 py-24 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
            <div>
              <p className="eyebrow">Principles</p>
              <h2 className="display mt-4 text-[34px] leading-tight">Built to be honest about what your resume says.</h2>
              <p className="mt-5 text-[14px] leading-relaxed text-slate-600">CareerPilot is the capstone project of Cohort 1 of the USBM × Mohs10 AI training program.</p>
            </div>
            <dl className="grid gap-4 sm:grid-cols-2">
              {PRINCIPLES.map(([t, d], i) => {
                const Icon = [ShieldCheck, Target, Lock][i];
                const tone = ['bg-brand-50 text-brand-600 ring-brand-100', 'bg-orange-50 text-orange-600 ring-orange-100', 'bg-emerald-50 text-emerald-700 ring-emerald-100'][i];
                return (
                  <div key={t} className={`rounded-[var(--radius-card)] border border-slate-200 bg-paper p-6 ${i === 2 ? 'sm:col-span-2' : ''}`}>
                    <span className={`grid h-10 w-10 place-items-center rounded-xl ring-1 ring-inset ${tone}`}>
                      <Icon className="h-5 w-5" strokeWidth={1.7} aria-hidden />
                    </span>
                    <dt className="display mt-5 text-[20px] leading-snug">{t}</dt>
                    <dd className="mt-2 text-[14px] leading-relaxed text-slate-600">{d}</dd>
                  </div>
                );
              })}
            </dl>
          </div>
        </section>

        {/* Playbook */}
        <section className="border-t border-slate-200">
          <div className="mx-auto max-w-[1160px] px-5 pt-24 sm:px-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="eyebrow">The playbook</p>
                <h2 className="display mt-4 max-w-xl text-[34px] leading-tight sm:text-[40px]">Small habits that make applications stronger.</h2>
              </div>
              <p className="max-w-sm text-[14px] leading-relaxed text-slate-600">The same advice the coach gives you, built into every tool — so you practise it, not just read it.</p>
            </div>
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {TIPS.map((t) => (
                <TipCard key={t.key} tip={{ ...t, to: authed ? t.to : '/register' }} />
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="px-5 py-20 sm:px-8">
          <div className="relative isolate mx-auto flex max-w-[1160px] flex-col gap-8 overflow-hidden rounded-[22px] bg-navy-900 px-8 py-14 sm:px-14 md:flex-row md:items-center md:justify-between">
            <NavyOrbit className="pointer-events-none absolute -right-16 -top-48 -z-10 h-[520px] w-[520px]" />
            <div>
              <h2 className="display text-[32px] leading-tight !text-white sm:text-[40px]">
                Start with your <span className="italic text-brand-300">resume.</span>
              </h2>
              <p className="mt-3 text-[15px] text-navy-300">Create an account and get your first scored report in about a minute.</p>
            </div>
            <HeroArt className="pointer-events-none absolute -bottom-8 right-[270px] hidden h-[230px] w-auto opacity-90 xl:block" />
            <Button as={Link} to={authed ? '/analyzer' : '/register'} size="lg" iconRight={ArrowRight} className="relative self-start md:self-auto">
              {authed ? 'Analyze a resume' : 'Create free account'}
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200">
        <div className="mx-auto flex max-w-[1160px] flex-col gap-5 px-5 py-10 text-[13px] text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div className="flex items-center gap-4">
            <Logo />
            <span className="hidden text-slate-400 sm:inline">AI Resume Tailor & Mock Interview Coach</span>
          </div>
          <nav className="flex flex-wrap gap-x-6 gap-y-1" aria-label="Footer">
            {NAV.map(([label, href]) => (
              <a key={href} href={href} className="hover:text-slate-900">
                {label}
              </a>
            ))}
            <Link to={authed ? '/dashboard' : '/login'} className="hover:text-slate-900">
              {authed ? 'Workspace' : 'Log in'}
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
