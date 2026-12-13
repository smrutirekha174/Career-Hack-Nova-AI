import { Link } from 'react-router-dom';
import { FileSearch, Wand2, MessagesSquare, ArrowRight, ArrowUpRight, Check, FileText, Mic, Inbox, ChevronRight } from 'lucide-react';
import { SectionTitle } from '../components/ui/Card';
import { Skeleton, ErrorState, EmptyState } from '../components/ui/Feedback';
import { ScoreBadge, Badge } from '../components/ui/Score';
import Button from '../components/ui/Button';
import TrendChart from '../components/TrendChart';
import { ToolArt, NavyOrbit, TOOL_THEME } from '../components/art/Art';
import { useAsync } from '../hooks/useAsync';
import { dashboardService } from '../services/interviewService';
import { useAuth } from '../context/AuthContext';
import { TIPS, TipCard } from '../components/cards/TipCards';
import { scoreTone } from '../utils/format';

const ACT = {
  resume_analysis: { icon: FileText, label: 'Resume analysis', tool: 'analyzer' },
  resume_tailor: { icon: Wand2, label: 'Tailored resume', tool: 'tailor' },
  interview: { icon: Mic, label: 'Mock interview', tool: 'interview' },
};
const activityLink = (a) => (a.type === 'interview' ? `/interview/${a.id}` : `/history/resume/${a.id}`);
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}
const today = () => new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });

/** One sentence built only from the user's real numbers. */
function statusLine(s) {
  const parts = [];
  if (typeof s.latestResumeScore === 'number') parts.push(`your latest resume scored ${s.latestResumeScore}`);
  if (s.interviewsCompleted) parts.push(`you’ve completed ${plural(s.interviewsCompleted, 'mock interview')}`);
  if (!parts.length) return 'Your workspace is ready. Start with your resume — every other tool builds on it.';
  const t = parts.join(', and ');
  return `${t[0].toUpperCase()}${t.slice(1)}.`;
}

/** The single most useful next action, derived from real usage. */
function nextStep(s) {
  if (!s.resumeAnalyses) return { tool: 'analyzer', to: '/analyzer', icon: FileSearch, title: 'Analyze your resume', why: 'Get a scored review with specific, prioritized fixes. Everything else builds on it.', cta: 'Upload resume' };
  if (!s.tailoredResumes) return { tool: 'tailor', to: '/tailor', icon: Wand2, title: 'Tailor it to a real job', why: 'Paste a job description to see your match score and the keywords you’re missing.', cta: 'Tailor resume' };
  if (!s.interviewsCompleted && !s.interviewsInProgress) return { tool: 'interview', to: '/interview', icon: MessagesSquare, title: 'Rehearse your first interview', why: 'Answer role-specific questions and get coached on every answer.', cta: 'Start interview' };
  if (s.interviewsInProgress) return { tool: 'interview', to: '/history', icon: MessagesSquare, title: 'Finish your open interview', why: `You have ${plural(s.interviewsInProgress, 'interview')} in progress. Complete it to get the final report.`, cta: 'Open history' };
  return { tool: 'interview', to: '/interview', icon: MessagesSquare, title: 'Practice another interview', why: `Your interview average is ${s.averageInterviewScore ?? '—'}. Regular practice is the fastest way to move it.`, cta: 'Start interview' };
}

const STEPS = [
  { key: 'resumeAnalyses', to: '/analyzer', title: 'Analyze your resume', text: 'Scored, section-by-section review' },
  { key: 'tailoredResumes', to: '/tailor', title: 'Tailor it to a job', text: 'Match score and keyword gaps' },
  { key: 'interviews', to: '/interview', title: 'Rehearse an interview', text: 'Feedback on every answer' },
];
const stepDone = (s, key) => (key === 'interviews' ? s.interviewsCompleted + s.interviewsInProgress > 0 : s[key] > 0);

/* ------------------------------------------------------------------ */
/*  Hero, right side: readiness snapshot (navy) or onboarding           */
/* ------------------------------------------------------------------ */
function Metric({ label, value, empty }) {
  const valid = typeof value === 'number';
  return (
    <div className="min-w-0">
      <p className="text-[12.5px] text-navy-300">{label}</p>
      <p className="mt-2 flex items-baseline gap-1.5">
        <span className={`display-num text-[56px] leading-[0.9] ${valid ? 'text-white' : 'text-navy-600'}`}>{valid ? value : '—'}</span>
        {valid && <span className="text-[13px] text-navy-400">/100</span>}
      </p>
      <p className="mt-2.5 text-[12.5px]">
        {valid ? (
          <span className="inline-flex items-center gap-1.5 text-navy-200">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: scoreTone(value).hex }} aria-hidden />
            {scoreTone(value).label}
          </span>
        ) : (
          <span className="text-navy-400">{empty}</span>
        )}
      </p>
    </div>
  );
}

function Snapshot({ data }) {
  const s = data.stats;
  return (
    <div className="surface-ink relative isolate flex h-full flex-col overflow-hidden p-6 sm:p-7">
      <NavyOrbit className="pointer-events-none absolute -right-36 -top-44 -z-10 h-[440px] w-[440px] opacity-90" />
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-navy-400">Readiness snapshot</p>
        <Link to="/history" className="inline-flex items-center gap-1 text-[12.5px] text-navy-300 transition-colors hover:text-white">
          History <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-6 sm:divide-x sm:divide-white/10">
        <Metric label="Latest resume score" value={s.latestResumeScore} empty="Run an analysis" />
        <div className="sm:pl-6">
          <Metric label="Interview average" value={s.averageInterviewScore} empty="Complete an interview" />
        </div>
      </div>
      <div className="mt-7 flex-1">
        <p className="mb-2 text-[12px] text-navy-400">Interview scores over time</p>
        <TrendChart points={data.interviewScores} label="Interview scores" color="#7f9cf5" height={84} dark />
      </div>
      <p className="mt-5 border-t border-white/[0.08] pt-4 text-[12.5px] text-navy-400">
        From {s.resumeAnalyses} {s.resumeAnalyses === 1 ? 'analysis' : 'analyses'}, {plural(s.tailoredResumes, 'tailored draft')} and {plural(s.interviewsCompleted, 'completed interview')}.
      </p>
    </div>
  );
}

function Onboarding({ stats }) {
  const done = STEPS.filter((st) => stepDone(stats, st.key)).length;
  const next = STEPS.findIndex((st) => !stepDone(stats, st.key));
  return (
    <section aria-labelledby="onb-h" className="surface-ink relative isolate flex h-full flex-col overflow-hidden p-6 sm:p-7">
      <NavyOrbit className="pointer-events-none absolute -right-36 -top-44 -z-10 h-[440px] w-[440px] opacity-90" />
      <div className="flex items-center justify-between gap-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-navy-400">Getting started</p>
        <p className="tabular text-[12.5px] text-navy-300">
          {done} of {STEPS.length} done
        </p>
      </div>
      <h2 id="onb-h" className="display mt-4 text-[26px] leading-tight !text-white">
        Three steps to a sharper application
      </h2>
      <div className="mt-4 flex gap-1.5" role="progressbar" aria-valuenow={done} aria-valuemin={0} aria-valuemax={STEPS.length} aria-label="Onboarding progress">
        {STEPS.map((st, i) => (
          <span key={st.key} className={`h-1 flex-1 rounded-full ${i < done ? 'bg-brand-400' : 'bg-white/10'}`} />
        ))}
      </div>
      <ol className="mt-6 flex-1 space-y-1">
        {STEPS.map((st, i) => {
          const isDone = stepDone(stats, st.key);
          const isNext = i === next;
          return (
            <li key={st.key}>
              <Link to={st.to} className={`group flex items-center gap-4 rounded-[11px] px-3 py-3 transition-colors ${isNext ? 'bg-white/[0.07]' : 'hover:bg-white/[0.04]'}`}>
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-[12.5px] font-semibold ${isDone ? 'bg-emerald-500/15 text-emerald-300' : isNext ? 'bg-brand-500 text-white' : 'text-navy-400 ring-1 ring-inset ring-white/15'}`}>
                  {isDone ? <Check className="h-4 w-4" strokeWidth={2.4} aria-label="Done" /> : i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className={`block text-[14px] font-medium ${isDone ? 'text-navy-400 line-through decoration-navy-600' : 'text-white'}`}>{st.title}</span>
                  <span className="block text-[12.5px] text-navy-400">{st.text}</span>
                </span>
                <ChevronRight className={`h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5 ${isNext ? 'text-white' : 'text-navy-500'}`} aria-hidden />
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Toolkit: three editorial columns on the page, not three boxes      */
/* ------------------------------------------------------------------ */
function Toolkit({ stats, onboarding }) {
  const next = STEPS.findIndex((st) => !stepDone(stats, st.key));
  const tools = [
    { tool: 'analyzer', n: '01', to: '/analyzer', icon: FileSearch, title: 'Resume Analyzer', text: 'An overall score, a section-by-section breakdown and rewrites for weak bullet points.', key: 'resumeAnalyses', meta: stats.resumeAnalyses ? `${plural(stats.resumeAnalyses, 'report')} · latest ${stats.latestResumeScore ?? '—'}` : null },
    { tool: 'tailor', n: '02', to: '/tailor', icon: Wand2, title: 'Resume Tailor', text: 'Rewrites your resume for one job description — reworded and reordered, never invented.', key: 'tailoredResumes', meta: stats.tailoredResumes ? plural(stats.tailoredResumes, 'tailored draft') : null },
    { tool: 'interview', n: '03', to: '/interview', icon: MessagesSquare, title: 'Mock Interview', text: 'Role-specific questions one at a time, with scored feedback and a stronger version of each answer.', key: 'interviews', meta: stats.interviewsCompleted ? `${plural(stats.interviewsCompleted, 'interview')} · avg ${stats.averageInterviewScore ?? '—'}` : null },
  ];
  return (
    <section aria-labelledby="tools-h" className="mb-14">
      <SectionTitle id="tools-h">Your toolkit</SectionTitle>
      <div className="grid gap-5 md:grid-cols-3">
        {tools.map(({ tool, n, to, icon: Icon, title, text, key, meta }, i) => {
          const done = stepDone(stats, key);
          return (
            <Link key={to} to={to} className="group surface flex flex-col overflow-hidden transition-[box-shadow,transform] duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]">
              <div className="overflow-hidden p-2.5 pb-0">
                <ToolArt tool={tool} className="block h-auto w-full rounded-[12px] transition-transform duration-500 group-hover:scale-[1.03]" />
              </div>
              <div className="flex flex-1 flex-col p-5 pt-4">
                <div className="flex items-center justify-between">
                  <span className="display-num text-[15px]" style={{ color: TOOL_THEME[tool].accent }}>
                    {n}
                  </span>
                  {onboarding ? (
                    done ? (
                      <Badge tone="green">
                        <Check className="h-3 w-3" strokeWidth={2.6} aria-hidden /> Done
                      </Badge>
                    ) : i === next ? (
                      <Badge tone="sky">Next step</Badge>
                    ) : (
                      <Badge>Not started</Badge>
                    )
                  ) : (
                    <span className={`grid h-8 w-8 place-items-center rounded-lg ring-1 ring-inset ${TOOL_THEME[tool].tile}`}>
                      <Icon className="h-4 w-4" strokeWidth={1.8} aria-hidden />
                    </span>
                  )}
                </div>
                <h3 className="display mt-2 text-[22px] leading-tight">{title}</h3>
                <p className="mt-2 flex-1 text-[13.5px] leading-relaxed text-slate-500">{text}</p>
                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-[12.5px]">
                  <span className="text-slate-500">{meta || 'Not used yet'}</span>
                  <span className="inline-flex items-center gap-1 font-medium text-slate-800 group-hover:text-brand-600">
                    Open <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Lower workspace                                                    */
/* ------------------------------------------------------------------ */
function RecentWork({ activity }) {
  return (
    <section aria-labelledby="act-h">
      <SectionTitle
        id="act-h"
        action={
          <Link to="/history" className="link text-[13px]">
            View all
          </Link>
        }
      >
        Recent work
      </SectionTitle>
      <ul className="surface divide-y divide-slate-100 overflow-hidden">
        {activity.map((a) => {
          const { icon: Icon, label, tool } = ACT[a.type];
          const d = new Date(a.date);
          return (
            <li key={`${a.type}-${a.id}`}>
              <Link to={activityLink(a)} className="group flex items-center gap-4 px-5 py-4 transition-colors hover:bg-slate-50 sm:gap-5">
                <span className="w-11 shrink-0 text-center leading-none">
                  <span className="display-num block text-[24px] text-slate-900">{d.getDate()}</span>
                  <span className="mt-1 block text-[10.5px] font-semibold uppercase tracking-[0.1em] text-slate-400">{d.toLocaleDateString(undefined, { month: 'short' })}</span>
                </span>
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ring-1 ring-inset ${TOOL_THEME[tool].tile}`}>
                  <Icon className="h-[18px] w-[18px]" strokeWidth={1.7} aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-medium text-slate-900">{a.title}</p>
                  <p className="mt-0.5 text-[12.5px] text-slate-500">{label}</p>
                </div>
                <ScoreBadge score={a.score} />
                <ChevronRight className="h-4 w-4 shrink-0 text-slate-300 transition-colors group-hover:text-slate-500 max-sm:hidden" aria-hidden />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Progress({ data }) {
  return (
    <section aria-labelledby="prog-h">
      <SectionTitle id="prog-h">Score history</SectionTitle>
      <div className="surface grid gap-8 p-6 sm:grid-cols-2">
        <div>
          <p className="mb-4 flex items-center gap-2 text-[13px] font-medium text-slate-700">
            <span className="h-2 w-2 rounded-full bg-navy-900" aria-hidden /> Resume analyses
          </p>
          <TrendChart points={data.resumeScores} label="Resume scores" color="#0d1628" />
        </div>
        <div>
          <p className="mb-4 flex items-center gap-2 text-[13px] font-medium text-slate-700">
            <span className="h-2 w-2 rounded-full bg-brand-500" aria-hidden /> Mock interviews
          </p>
          <TrendChart points={data.interviewScores} label="Interview scores" color="#2f57e4" />
        </div>
      </div>
    </section>
  );
}

function FocusNext({ recommendations, topics }) {
  return (
    <aside className="min-w-0 space-y-10">
      <section aria-labelledby="focus-h">
        <SectionTitle id="focus-h">Focus next</SectionTitle>
        {recommendations.length ? (
          <ol className="space-y-3">
            {recommendations.map((r, i) => (
              <li key={i} className={`surface flex gap-4 p-5 ${r.source === 'resume' ? 'border-l-[3px] border-l-brand-500' : 'border-l-[3px] border-l-emerald-600'}`}>
                <span className={`display-num w-7 shrink-0 text-[22px] leading-none ${r.source === 'resume' ? 'text-brand-500' : 'text-emerald-600'}`}>{String(i + 1).padStart(2, '0')}</span>
                <div className="min-w-0">
                  <p className="text-[14.5px] font-medium leading-snug text-slate-900">{r.text}</p>
                  {r.detail && <p className="mt-1 text-[13px] leading-relaxed text-slate-500">{r.detail}</p>}
                  <p className="mt-2 text-[11.5px] font-medium uppercase tracking-[0.08em] text-slate-400">From your latest {r.source === 'resume' ? 'resume analysis' : 'interview'}</p>
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-[13.5px] leading-relaxed text-slate-500">Recommendations appear here after your first analysis or interview.</p>
        )}
      </section>

      {topics.length > 0 && (
        <section aria-labelledby="topics-h">
          <SectionTitle id="topics-h">Topics to study</SectionTitle>
          <ul className="surface-tint flex flex-wrap gap-2 p-4">
            {topics.map((t) => (
              <li key={t} className="chip">
                {t}
              </li>
            ))}
          </ul>
        </section>
      )}
    </aside>
  );
}

const BANDS = [
  ['80–100', 'Strong', '#13875c'],
  ['60–79', 'Good', '#2f57e4'],
  ['40–59', 'Needs work', '#c27606'],
  ['0–39', 'Weak', '#c2412d'],
];

function Playbook() {
  return (
    <section aria-labelledby="pb-h" className="mt-14">
      <SectionTitle id="pb-h">Career playbook</SectionTitle>
      <div className="grid gap-5 md:grid-cols-3">
        {TIPS.map((t) => (
          <TipCard key={t.key} tip={t} />
        ))}
      </div>
    </section>
  );
}

function NewUserLower() {
  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
      <section aria-labelledby="act-h">
        <SectionTitle id="act-h">Recent work</SectionTitle>
        <EmptyState art icon={Inbox} title="Your work will collect here" description="Every analysis, tailored draft and interview is saved with its score, so you can reopen it and compare attempts over time." compact />
      </section>
      <section aria-labelledby="bands-h">
        <SectionTitle id="bands-h">How scores read</SectionTitle>
        <ul className="divide-y divide-slate-200">
          {BANDS.map(([range, label, hex]) => (
            <li key={label} className="flex items-center gap-3 py-3 text-[13.5px] first:pt-1">
              <span className="h-2 w-2 rounded-full" style={{ background: hex }} aria-hidden />
              <span className="flex-1 font-medium text-slate-800">{label}</span>
              <span className="tabular text-slate-500">{range}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[12.5px] leading-relaxed text-slate-500">Scores come only from your own resume and answers. If a file can’t be read, you get an error — never an estimate.</p>
      </section>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useAsync(() => dashboardService.get(), []);
  const first = user?.name?.split(' ')[0];
  const s = data?.stats;
  const hasActivity = !!data?.activity.length;
  const brandNew = s && !s.resumeAnalyses && !s.tailoredResumes && !s.interviewsCompleted && !s.interviewsInProgress;
  const onboarding = s && STEPS.some((st) => !stepDone(s, st.key));
  const step = s && nextStep(s);

  return (
    <>
      {error && (
        <div className="mb-8">
          <ErrorState error={error} onRetry={reload} title="Could not load your workspace" />
        </div>
      )}

      {/* Hero */}
      <section className="mb-14 grid gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-10">
        <div className="flex min-w-0 flex-col">
          <p className="eyebrow">{today()}</p>
          <h1 className="display mt-4 text-[40px] leading-[1.04] sm:text-[52px]">
            {greeting()},
            <br />
            <span className="italic text-brand-600">{first}</span>.
          </h1>
          <p className="mt-5 max-w-lg text-[16px] leading-relaxed text-slate-600">{s ? statusLine(s) : 'Loading your workspace…'}</p>

          {step ? (
            <div className="mt-auto pt-8">
              <div className="surface flex flex-col gap-5 p-4 sm:flex-row sm:items-center sm:p-4 sm:pr-6">
                <ToolArt tool={step.tool} className="h-auto w-full shrink-0 sm:w-[132px]" />
                <div className="min-w-0 flex-1">
                  <p className="eyebrow !text-brand-600">Recommended next</p>
                  <p className="mt-1 text-[17px] font-semibold text-slate-900">{step.title}</p>
                  <p className="mt-0.5 text-[13.5px] leading-relaxed text-slate-500">{step.why}</p>
                </div>
                <Button as={Link} to={step.to} variant="dark" size="lg" iconRight={ArrowRight} className="max-sm:w-full">
                  {step.cta}
                </Button>
              </div>
            </div>
          ) : (
            loading && <Skeleton className="mt-8 h-28" />
          )}
        </div>

        <div className="min-w-0">{data ? brandNew ? <Onboarding stats={s} /> : <Snapshot data={data} /> : loading ? <Skeleton className="h-[380px]" /> : null}</div>
      </section>

      {data && (
        <>
          <Toolkit stats={s} onboarding={onboarding && !brandNew} />

          {hasActivity ? (
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:gap-12">
              <div className="min-w-0 space-y-12">
                <RecentWork activity={data.activity} />
                <Progress data={data} />
              </div>
              <FocusNext recommendations={data.recommendations} topics={data.topicsToStudy} />
            </div>
          ) : (
            <NewUserLower />
          )}
          <Playbook />
        </>
      )}
    </>
  );
}
