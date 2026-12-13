import { Link } from 'react-router-dom';
import { FileSearch, Wand2, MessagesSquare, ArrowRight, ArrowUpRight, Check, FileText, Mic } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Skeleton, ErrorState } from '../components/ui/Feedback';
import { ScoreBadge } from '../components/ui/Score';
import TrendChart from '../components/TrendChart';
import { useAsync } from '../hooks/useAsync';
import { dashboardService } from '../services/interviewService';
import { useAuth } from '../context/AuthContext';
import { formatDateTime } from '../utils/format';

const ACT_ICON = { resume_analysis: FileText, resume_tailor: Wand2, interview: Mic };
const ACT_LABEL = { resume_analysis: 'Resume analysis', resume_tailor: 'Tailored resume', interview: 'Mock interview' };
const activityLink = (a) => (a.type === 'interview' ? `/interview/${a.id}` : `/history/resume/${a.id}`);

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}
const today = () => new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });

/** One-line status sentence built only from the user's real numbers. */
function statusLine(stats) {
  if (!stats) return 'Loading your workspace…';
  const parts = [];
  if (typeof stats.latestResumeScore === 'number') parts.push(`your latest resume score is ${stats.latestResumeScore}`);
  if (stats.interviewsCompleted) parts.push(`you’ve completed ${stats.interviewsCompleted} mock interview${stats.interviewsCompleted === 1 ? '' : 's'}`);
  if (!parts.length) return 'Start with your resume — it powers every other tool in your workspace.';
  const s = parts.join(' and ');
  return `${s[0].toUpperCase()}${s.slice(1)}.`;
}

/* ------------------------------------------------------------------ */
/*  Tools: one panel, three columns, each with real usage context      */
/* ------------------------------------------------------------------ */
function Tools({ stats }) {
  const tools = [
    {
      to: '/analyzer',
      icon: FileSearch,
      title: 'Resume Analyzer',
      text: 'Score your resume and get prioritized, line-specific fixes.',
      meta: stats?.resumeAnalyses ? `Latest score ${stats.latestResumeScore ?? '—'} · ${stats.resumeAnalyses} run${stats.resumeAnalyses === 1 ? '' : 's'}` : 'Not used yet',
    },
    {
      to: '/tailor',
      icon: Wand2,
      title: 'Resume Tailor',
      text: 'Adapt your resume to a job description without inventing facts.',
      meta: stats?.tailoredResumes ? `${stats.tailoredResumes} tailored draft${stats.tailoredResumes === 1 ? '' : 's'}` : 'Not used yet',
    },
    {
      to: '/interview',
      icon: MessagesSquare,
      title: 'Mock Interview',
      text: 'Practice role-specific questions with feedback on every answer.',
      meta: stats?.interviewsCompleted ? `Average ${stats.averageInterviewScore ?? '—'} · ${stats.interviewsCompleted} completed` : 'Not used yet',
    },
  ];
  return (
    <section aria-labelledby="tools-h" className="mb-10">
      <h2 id="tools-h" className="mb-3 text-[13px] font-medium text-slate-500">
        Tools
      </h2>
      <div className="surface grid overflow-hidden md:grid-cols-3">
        {tools.map(({ to, icon: Icon, title, text, meta }, i) => (
          <Link key={to} to={to} className={`group flex flex-col p-5 transition-colors hover:bg-slate-50/80 ${i ? 'border-t border-slate-100 md:border-l md:border-t-0' : ''}`}>
            <div className="flex items-start justify-between">
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-brand-50 text-brand-600 ring-1 ring-inset ring-brand-100">
                <Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden />
              </span>
              <ArrowUpRight className="h-4 w-4 text-slate-300 transition-colors group-hover:text-brand-500" aria-hidden />
            </div>
            <h3 className="mt-4 text-[15px] font-semibold text-slate-900">{title}</h3>
            <p className="mt-1 text-[13.5px] leading-relaxed text-slate-500">{text}</p>
            <p className="mt-4 text-[12.5px] text-slate-400">{meta}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Onboarding: progress driven by real usage                           */
/* ------------------------------------------------------------------ */
function Onboarding({ stats }) {
  const steps = [
    { to: '/analyzer', icon: FileSearch, title: 'Analyze your resume', text: 'Upload a PDF or DOCX and get a scored, section-by-section review.', done: (stats?.resumeAnalyses || 0) > 0, cta: 'Upload resume' },
    { to: '/tailor', icon: Wand2, title: 'Tailor it to a real job', text: 'Paste a job description to see your match score and missing keywords.', done: (stats?.tailoredResumes || 0) > 0, cta: 'Tailor resume' },
    { to: '/interview', icon: MessagesSquare, title: 'Rehearse an interview', text: 'Answer 3–10 questions for your target role and get coached on each one.', done: (stats?.interviewsCompleted || 0) + (stats?.interviewsInProgress || 0) > 0, cta: 'Start interview' },
  ];
  const completed = steps.filter((s) => s.done).length;
  const nextIndex = steps.findIndex((s) => !s.done);

  return (
    <section aria-labelledby="onb-h" className="surface mb-10 grid overflow-hidden lg:grid-cols-[300px_1fr]">
      <div className="border-b border-slate-100 bg-slate-50/70 p-6 lg:border-b-0 lg:border-r">
        <p className="text-[13px] font-medium text-brand-600">Getting started</p>
        <h2 id="onb-h" className="mt-2 text-[19px] font-semibold leading-snug">Set up your career workspace</h2>
        <p className="mt-2 text-[13.5px] leading-relaxed text-slate-500">Three short steps. Each one uses your own resume, so the feedback gets more specific as you go.</p>
        <div className="mt-6">
          <div className="mb-2 flex justify-between text-[12.5px]">
            <span className="text-slate-500">Progress</span>
            <span className="tabular font-medium text-slate-700">
              {completed} of {steps.length}
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-valuenow={completed} aria-valuemin={0} aria-valuemax={steps.length} aria-label="Onboarding progress">
            <div className="h-full rounded-full bg-brand-500 transition-[width] duration-500" style={{ width: `${(completed / steps.length) * 100}%` }} />
          </div>
        </div>
      </div>
      <ol className="divide-y divide-slate-100">
        {steps.map(({ to, icon: Icon, title, text, done, cta }, i) => {
          const isNext = i === nextIndex;
          return (
            <li key={to} className={`flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center ${isNext ? 'bg-brand-50/40' : ''}`}>
              <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${done ? 'bg-emerald-50 text-emerald-600 ring-1 ring-inset ring-emerald-200' : isNext ? 'bg-white text-brand-600 ring-1 ring-inset ring-brand-200' : 'bg-white text-slate-400 ring-1 ring-inset ring-slate-200'}`}>
                {done ? <Check className="h-4 w-4" strokeWidth={2.4} aria-label="Completed" /> : <Icon className="h-[17px] w-[17px]" strokeWidth={1.8} aria-hidden />}
              </span>
              <div className="min-w-0 flex-1">
                <p className={`text-[14.5px] font-medium ${done ? 'text-slate-400 line-through decoration-slate-300' : 'text-slate-900'}`}>
                  <span className="tabular mr-1.5 text-slate-400">{i + 1}.</span>
                  {title}
                </p>
                <p className="mt-0.5 text-[13.5px] text-slate-500">{text}</p>
              </div>
              {done ? (
                <span className="text-[13px] font-medium text-emerald-600 sm:w-32 sm:text-right">Done</span>
              ) : (
                <Link
                  to={to}
                  className={`inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg px-3.5 text-[13px] font-medium transition-colors sm:w-36 ${isNext ? 'bg-brand-500 text-white shadow-[0_1px_2px_rgb(16_24_40/0.12)] hover:bg-brand-600' : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'}`}
                >
                  {cta} <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Overview numbers                                                   */
/* ------------------------------------------------------------------ */
function Overview({ stats }) {
  const items = [
    ['Latest resume score', stats.latestResumeScore, '/100'],
    ['Avg. interview score', stats.averageInterviewScore, '/100'],
    ['Interviews completed', stats.interviewsCompleted, stats.interviewsInProgress ? `${stats.interviewsInProgress} in progress` : null],
    ['Tailored resumes', stats.tailoredResumes, null],
  ];
  return (
    <dl className="mb-10 grid grid-cols-2 gap-x-6 gap-y-6 lg:grid-cols-4">
      {items.map(([label, value, suffix]) => (
        <div key={label} className="border-l-2 border-slate-200 pl-4">
          <dt className="text-[13px] text-slate-500">{label}</dt>
          <dd className="mt-1 flex items-baseline gap-1.5">
            <span className="tabular text-[30px] font-semibold leading-none tracking-[-0.02em] text-slate-900">{value ?? '—'}</span>
            {value != null && suffix && <span className="text-[12.5px] text-slate-400">{suffix}</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useAsync(() => dashboardService.get(), []);
  const first = user?.name?.split(' ')[0];
  const stats = data?.stats;
  const hasActivity = !!data?.activity.length;
  const onboardingOpen = stats && (!stats.resumeAnalyses || !stats.tailoredResumes || !(stats.interviewsCompleted + stats.interviewsInProgress));

  return (
    <>
      {/* Welcome */}
      <section className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <p className="text-[13px] text-slate-500">{today()}</p>
          <h1 className="mt-1.5 text-[30px] font-semibold leading-tight tracking-[-0.02em]">
            {greeting()}, {first}
          </h1>
          <p className="mt-2 max-w-xl text-[15px] text-slate-500">{statusLine(stats)}</p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Link to="/analyzer" className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white shadow-[0_1px_2px_rgb(16_24_40/0.12),inset_0_1px_0_rgb(255_255_255/0.12)] hover:bg-brand-600">
            <FileSearch className="h-4 w-4" aria-hidden /> Analyze a resume
          </Link>
          <Link to="/tailor" className="inline-flex h-10 items-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 shadow-[0_1px_2px_rgb(16_24_40/0.05)] hover:bg-slate-50">
            Tailor for a job
          </Link>
        </div>
      </section>

      {error && (
        <div className="mb-8">
          <ErrorState error={error} onRetry={reload} title="Could not load your dashboard" />
        </div>
      )}

      {loading && !data && (
        <div className="space-y-6">
          <Skeleton className="h-44" />
          <Skeleton className="h-56" />
        </div>
      )}

      {data && (
        <>
          {hasActivity && <Overview stats={stats} />}
          {onboardingOpen && <Onboarding stats={stats} />}
          <Tools stats={stats} />

          {hasActivity && (
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
              <div className="min-w-0 space-y-8">
                <section aria-labelledby="act-h">
                  <div className="mb-3 flex items-baseline justify-between">
                    <h2 id="act-h" className="text-[13px] font-medium text-slate-500">
                      Recent activity
                    </h2>
                    <Link to="/history" className="text-[13px] font-medium text-brand-600 hover:text-brand-700">
                      View history
                    </Link>
                  </div>
                  <ul className="surface divide-y divide-slate-100 overflow-hidden">
                    {data.activity.map((a) => {
                      const Icon = ACT_ICON[a.type];
                      return (
                        <li key={`${a.type}-${a.id}`}>
                          <Link to={activityLink(a)} className="flex items-center gap-3.5 px-5 py-3.5 transition-colors hover:bg-slate-50">
                            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-500">
                              <Icon className="h-4 w-4" strokeWidth={1.8} aria-hidden />
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[14px] text-slate-900">{a.title}</p>
                              <p className="text-[12.5px] text-slate-500">
                                {ACT_LABEL[a.type]} · {formatDateTime(a.date)}
                              </p>
                            </div>
                            <ScoreBadge score={a.score} />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </section>

                <section aria-labelledby="prog-h">
                  <h2 id="prog-h" className="mb-3 text-[13px] font-medium text-slate-500">
                    Progress over time
                  </h2>
                  <Card>
                    <div className="grid gap-8 sm:grid-cols-2">
                      <div>
                        <p className="mb-3 flex items-center gap-2 text-[13px] text-slate-600">
                          <span className="h-2 w-2 rounded-full bg-slate-400" /> Resume score
                        </p>
                        <TrendChart points={data.resumeScores} label="Resume scores" color="#94a3b8" />
                      </div>
                      <div>
                        <p className="mb-3 flex items-center gap-2 text-[13px] text-slate-600">
                          <span className="h-2 w-2 rounded-full bg-brand-500" /> Interview score
                        </p>
                        <TrendChart points={data.interviewScores} label="Interview scores" color="#2f6bdc" />
                      </div>
                    </div>
                  </Card>
                </section>
              </div>

              <aside className="min-w-0 space-y-8">
                <section aria-labelledby="focus-h">
                  <h2 id="focus-h" className="mb-3 text-[13px] font-medium text-slate-500">
                    What to work on next
                  </h2>
                  {data.recommendations.length ? (
                    <ol className="space-y-3">
                      {data.recommendations.map((r, i) => (
                        <li key={i} className="surface flex gap-3.5 p-4">
                          <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${r.source === 'resume' ? 'bg-brand-500' : 'bg-emerald-500'}`} aria-hidden />
                          <div className="min-w-0">
                            <p className="text-[14px] font-medium leading-snug text-slate-900">{r.text}</p>
                            {r.detail && <p className="mt-1 text-[13px] leading-relaxed text-slate-500">{r.detail}</p>}
                            <p className="mt-2 text-[12px] text-slate-400">From your latest {r.source === 'resume' ? 'resume analysis' : 'interview'}</p>
                          </div>
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <p className="text-[13.5px] text-slate-500">Recommendations appear after your first analysis or interview.</p>
                  )}
                </section>

                {data.topicsToStudy.length > 0 && (
                  <section aria-labelledby="topics-h">
                    <h2 id="topics-h" className="mb-3 text-[13px] font-medium text-slate-500">
                      Topics to study
                    </h2>
                    <ul className="flex flex-wrap gap-2">
                      {data.topicsToStudy.map((t) => (
                        <li key={t} className="rounded-md bg-white px-2.5 py-1 text-[13px] text-slate-700 ring-1 ring-inset ring-slate-200">
                          {t}
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </aside>
            </div>
          )}
        </>
      )}
    </>
  );
}
