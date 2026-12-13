import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Menu, X, Check } from 'lucide-react';
import Logo from '../components/Logo';
import ProductPreview from '../components/landing/ProductPreview';
import { useAuth } from '../context/AuthContext';

const NAV = [
  ['Features', '#features'],
  ['How it works', '#how-it-works'],
  ['About', '#about'],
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
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-ink-900/95">
      <div className="mx-auto flex h-14 max-w-[1080px] items-center gap-8 px-5">
        <Link to="/" aria-label="CareerPilot home">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-6 md:flex" aria-label="Primary">
          {NAV.map(([label, href]) => (
            <a key={href} href={href} className="text-[13.5px] text-zinc-400 transition-colors hover:text-zinc-100">
              {label}
            </a>
          ))}
        </nav>
        <div className="ml-auto hidden items-center gap-2 md:flex">
          {authed ? (
            <Link to="/dashboard" className="inline-flex h-8 items-center rounded-md bg-zinc-100 px-3 text-[13px] font-medium text-ink-900 hover:bg-white">
              Open dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="inline-flex h-8 items-center rounded-md px-3 text-[13px] text-zinc-300 hover:text-white">
                Log in
              </Link>
              <Link to="/register" className="inline-flex h-8 items-center rounded-md bg-zinc-100 px-3 text-[13px] font-medium text-ink-900 hover:bg-white">
                Get started
              </Link>
            </>
          )}
        </div>
        <button className="ml-auto grid h-8 w-8 place-items-center rounded-md text-zinc-400 hover:bg-white/[0.06] md:hidden" onClick={() => setOpen((o) => !o)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}>
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>
      {open && (
        <div className="border-t border-white/[0.06] px-5 py-3 md:hidden">
          {NAV.map(([label, href]) => (
            <a key={href} href={href} onClick={() => setOpen(false)} className="block py-2 text-sm text-zinc-300">
              {label}
            </a>
          ))}
          <div className="mt-2 flex gap-2 border-t border-white/[0.06] pt-3">
            <Link to={authed ? '/dashboard' : '/login'} className="flex-1 rounded-md border border-white/10 py-2 text-center text-sm text-zinc-200">
              {authed ? 'Dashboard' : 'Log in'}
            </Link>
            {!authed && (
              <Link to="/register" className="flex-1 rounded-md bg-zinc-100 py-2 text-center text-sm font-medium text-ink-900">
                Get started
              </Link>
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
        <section className="mx-auto max-w-[1080px] px-5 pb-16 pt-16 sm:pt-20">
          <div className="max-w-[640px]">
            <h1 className="text-[34px] font-semibold leading-[1.15] tracking-[-0.02em] sm:text-[44px]">Resume feedback and interview practice, based on your actual experience.</h1>
            <p className="mt-5 text-[16px] leading-relaxed text-zinc-400">
              CareerPilot reviews your resume, adapts it to a specific job description and runs realistic mock interviews — with feedback that points to what you actually wrote.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to={to('/tailor')} className="inline-flex h-10 items-center gap-2 rounded-md bg-brand-500 px-4 text-sm font-medium text-white hover:bg-brand-600">
                Build my resume <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link to={to('/interview')} className="inline-flex h-10 items-center rounded-md border border-white/[0.12] px-4 text-sm font-medium text-zinc-200 hover:bg-white/[0.05]">
                Try a mock interview
              </Link>
            </div>
            <p className="mt-5 text-[13px] text-zinc-500">Free · PDF and DOCX · Analysis by Google Gemini</p>
          </div>
          <div className="mt-14">
            <ProductPreview />
          </div>
        </section>

        {/* Features */}
        <section id="features" className="scroll-mt-16 border-t border-white/[0.06]">
          <div className="mx-auto max-w-[1080px] px-5 py-16">
            <h2 className="text-[13px] font-medium text-zinc-500">Features</h2>
            <p className="mt-2 max-w-xl text-[24px] font-semibold leading-snug tracking-[-0.01em] text-zinc-100">Three tools that work from the same source: your resume.</p>
            <div className="mt-10 grid gap-10 md:grid-cols-3 md:gap-8">
              {FEATURES.map(({ title, text, points }) => (
                <article key={title} className="border-t border-white/[0.1] pt-5">
                  <h3 className="text-[15px] font-semibold">{title}</h3>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-zinc-400">{text}</p>
                  <ul className="mt-4 space-y-1.5">
                    {points.map((p) => (
                      <li key={p} className="flex items-start gap-2 text-[13px] text-zinc-300">
                        <Check className="mt-[3px] h-3.5 w-3.5 shrink-0 text-zinc-500" aria-hidden /> {p}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="scroll-mt-16 border-t border-white/[0.06] bg-ink-950">
          <div className="mx-auto max-w-[1080px] px-5 py-16">
            <h2 className="text-[13px] font-medium text-zinc-500">How it works</h2>
            <ol className="mt-8 grid gap-8 md:grid-cols-3">
              {STEPS.map(([title, text], i) => (
                <li key={title}>
                  <span className="tabular text-[13px] text-zinc-600">0{i + 1}</span>
                  <h3 className="mt-2 text-[15px] font-semibold">{title}</h3>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-zinc-400">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* About / principles */}
        <section id="about" className="scroll-mt-16 border-t border-white/[0.06]">
          <div className="mx-auto grid max-w-[1080px] gap-10 px-5 py-16 md:grid-cols-[1fr_1.4fr]">
            <div>
              <h2 className="text-[13px] font-medium text-zinc-500">About</h2>
              <p className="mt-2 text-[24px] font-semibold leading-snug tracking-[-0.01em] text-zinc-100">Built to be honest about what your resume says.</p>
              <p className="mt-4 text-[13.5px] leading-relaxed text-zinc-400">CareerPilot is the final capstone project of Cohort 1 of the USBM × Mohs10 AI training program.</p>
            </div>
            <dl className="divide-y divide-white/[0.06] border-y border-white/[0.06]">
              {PRINCIPLES.map(([t, d]) => (
                <div key={t} className="grid gap-1 py-5 sm:grid-cols-[180px_1fr] sm:gap-6">
                  <dt className="text-[14px] font-medium text-zinc-100">{t}</dt>
                  <dd className="text-[13.5px] leading-relaxed text-zinc-400">{d}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-white/[0.06]">
          <div className="mx-auto flex max-w-[1080px] flex-col gap-5 px-5 py-14 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[20px] font-semibold text-zinc-100">Start with your resume.</p>
              <p className="mt-1 text-[13.5px] text-zinc-400">Create an account and get your first report in about a minute.</p>
            </div>
            <Link to={authed ? '/analyzer' : '/register'} className="inline-flex h-10 items-center gap-2 self-start rounded-md bg-brand-500 px-4 text-sm font-medium text-white hover:bg-brand-600 sm:self-auto">
              {authed ? 'Analyze a resume' : 'Create free account'} <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/[0.06]">
        <div className="mx-auto flex max-w-[1080px] flex-col gap-4 px-5 py-8 text-[13px] text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="hidden sm:inline">AI Resume Tailor & Mock Interview Coach</span>
          </div>
          <nav className="flex flex-wrap gap-x-5 gap-y-1" aria-label="Footer">
            {NAV.map(([label, href]) => (
              <a key={href} href={href} className="hover:text-zinc-200">
                {label}
              </a>
            ))}
            <Link to={authed ? '/dashboard' : '/login'} className="hover:text-zinc-200">
              {authed ? 'Dashboard' : 'Log in'}
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
