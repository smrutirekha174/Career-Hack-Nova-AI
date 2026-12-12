import { Link } from 'react-router-dom';
import { FileSearch, Wand2, MessagesSquare, ArrowRight, Activity, Lightbulb, TrendingUp, BookOpen, FileText, Mic, Sparkles, Target, Gauge } from 'lucide-react';
import { PageHeader } from '../layouts/AppLayout';
import { Card, CardHeader, IconTile } from '../components/ui/Card';
import { Skeleton, ErrorState } from '../components/ui/Feedback';
import { ScoreBadge, Badge, ScoreRing } from '../components/ui/Score';
import TrendChart from '../components/TrendChart';
import { useAsync } from '../hooks/useAsync';
import { dashboardService } from '../services/interviewService';
import { useAuth } from '../context/AuthContext';
import { formatDateTime, scoreTone } from '../utils/format';

const SHORTCUTS = [
  { to: '/analyzer', icon: FileSearch, tone: 'brand', title: 'Analyze resume', text: 'Score + section-by-section report' },
  { to: '/tailor', icon: Wand2, tone: 'sky', title: 'Tailor for a job', text: 'Match any job description' },
  { to: '/interview', icon: MessagesSquare, tone: 'green', title: 'Mock interview', text: 'Practice with AI feedback' },
];

const ACT_ICON = { resume_analysis: FileText, resume_tailor: Wand2, interview: Mic };
const activityLink = (a) => (a.type === 'interview' ? `/interview/${a.id}` : `/history/resume/${a.id}`);

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

function Stat({ icon, tone, label, value, hint, suffix }) {
  return (
    <Card className="!p-5">
      <div className="flex items-center justify-between">
        <p className="text-[13px] text-slate-400">{label}</p>
        <IconTile icon={icon} tone={tone} size="sm" />
      </div>
      <p className="mt-3 tabular text-[28px] font-semibold leading-none text-slate-50">
        {value ?? '—'}
        {value != null && suffix && <span className="ml-0.5 text-sm font-normal text-slate-500">{suffix}</span>}
      </p>
      <p className="mt-2 h-4 text-xs text-slate-500">{hint}</p>
    </Card>
  );
}

function Onboarding() {
  const steps = [
    { to: '/analyzer', icon: FileSearch, title: 'Get your resume score', text: 'Upload a PDF or DOCX for an honest AI review.' },
    { to: '/tailor', icon: Target, title: 'Tailor it to a job', text: 'Paste a job description to see your keyword gaps.' },
    { to: '/interview', icon: MessagesSquare, title: 'Rehearse an interview', text: 'Answer 3–10 questions and get coached.' },
  ];
  return (
    <div className="relative overflow-hidden rounded-[var(--radius-card)] border border-white/[0.08] bg-gradient-to-br from-brand-600/[0.14] via-ink-850 to-ink-850 p-6 sm:p-8 animate-fade-in">
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-40" />
      <div className="relative">
        <IconTile icon={Sparkles} tone="brand" size="lg" />
        <h2 className="mt-5 text-xl font-semibold">Let’s get you interview-ready</h2>
        <p className="mt-1.5 max-w-lg text-sm text-slate-400">Your dashboard fills up with real scores and recommendations as you use the tools. Start with any of these:</p>
        <ol className="mt-6 grid gap-3 md:grid-cols-3">
          {steps.map(({ to, icon: Icon, title, text }, i) => (
            <li key={to}>
              <Link to={to} className="group flex h-full gap-3 rounded-xl border border-white/[0.07] bg-ink-900/60 p-4 transition hover:border-brand-400/40 hover:bg-ink-900/80">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-500/20 text-xs font-semibold text-brand-200">{i + 1}</span>
                <div>
                  <p className="flex items-center gap-1.5 text-sm font-medium text-slate-100">
                    <Icon className="h-3.5 w-3.5 text-brand-300" aria-hidden /> {title}
                  </p>
                  <p className="mt-1 text-[13px] text-slate-500">{text}</p>
                </div>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useAsync(() => dashboardService.get(), []);
  const first = user?.name?.split(' ')[0];
  const isNew = data && !data.activity.length;
  const latest = data?.stats.latestResumeScore;
  const recentResumes = data?.activity.filter((a) => a.type !== 'interview').slice(0, 4) || [];

  return (
    <>
      <PageHeader eyebrow={greeting()} title={`Welcome back, ${first}`} description="Your career prep at a glance — every number here comes from your own activity." />

      <div className="mb-7 grid gap-3 sm:grid-cols-3">
        {SHORTCUTS.map(({ to, icon, tone, title, text }) => (
          <Link key={to} to={to} className="surface group flex items-center gap-4 p-4 transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-white/[0.14]">
            <IconTile icon={icon} tone={tone} size="lg" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-slate-100">{title}</p>
              <p className="truncate text-[13px] text-slate-500">{text}</p>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-slate-600 transition group-hover:translate-x-0.5 group-hover:text-brand-300" aria-hidden />
          </Link>
        ))}
      </div>

      {error && <ErrorState error={error} onRetry={reload} title="Could not load your dashboard" />}

      {loading && !data && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-[118px]" />
          ))}
          <Skeleton className="h-72 sm:col-span-2" />
          <Skeleton className="h-72 sm:col-span-2" />
        </div>
      )}

      {isNew && <Onboarding />}

      {data && !isNew && (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat icon={Gauge} tone="brand" label="Latest resume score" value={latest} suffix="/100" hint={`${data.stats.resumeAnalyses} ${data.stats.resumeAnalyses === 1 ? 'analysis' : 'analyses'}`} />
            <Stat icon={Wand2} tone="sky" label="Tailored resumes" value={data.stats.tailoredResumes} hint="Job-specific drafts" />
            <Stat icon={MessagesSquare} tone="green" label="Interviews completed" value={data.stats.interviewsCompleted} hint={data.stats.interviewsInProgress ? `${data.stats.interviewsInProgress} in progress` : 'Keep practicing'} />
            <Stat icon={TrendingUp} tone="amber" label="Avg. interview score" value={data.stats.averageInterviewScore} suffix="/100" hint="Across completed sessions" />
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            <Card className="flex flex-col items-center justify-center text-center">
              <p className="eyebrow mb-4 self-start">Resume health</p>
              <ScoreRing score={latest} size={148} stroke={10} label="Latest" sublabel={typeof latest === 'number' ? scoreTone(latest).label : null} />
              <p className="mt-4 text-[13px] text-slate-400">{typeof latest === 'number' ? 'From your most recent analysis.' : 'Analyze a resume to get your score.'}</p>
              <Link to="/analyzer" className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-brand-300 hover:text-brand-200">
                {typeof latest === 'number' ? 'Re-analyze' : 'Analyze now'} <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            </Card>
            <Card className="lg:col-span-2">
              <CardHeader icon={TrendingUp} title="Progress over time" subtitle="Resume analyses and completed interviews" />
              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <p className="mb-3 flex items-center gap-2 text-xs text-slate-400">
                    <span className="h-2 w-2 rounded-full bg-brand-400" /> Resume score
                  </p>
                  <TrendChart points={data.resumeScores} label="Resume scores" color="#9b87ff" height={120} />
                </div>
                <div>
                  <p className="mb-3 flex items-center gap-2 text-xs text-slate-400">
                    <span className="h-2 w-2 rounded-full bg-sky-soft" /> Interview score
                  </p>
                  <TrendChart points={data.interviewScores} label="Interview scores" color="#7cb4ff" height={120} />
                </div>
              </div>
            </Card>
          </div>

          <div className="grid gap-5 lg:grid-cols-5">
            <Card className="lg:col-span-3 lg:self-start">
              <CardHeader icon={Activity} title="Recent activity" action={<Link to="/history" className="text-[13px] font-medium text-brand-300 hover:text-brand-200">View all</Link>} />
              <ul className="-mx-2">
                {data.activity.map((a) => {
                  const Icon = ACT_ICON[a.type];
                  return (
                    <li key={`${a.type}-${a.id}`}>
                      <Link to={activityLink(a)} className="flex items-center gap-3 rounded-xl px-2 py-2.5 transition hover:bg-white/[0.03]">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-white/[0.06] bg-white/[0.03] text-slate-400">
                          <Icon className="h-4 w-4" aria-hidden />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[13.5px] text-slate-200">{a.title}</p>
                          <p className="text-xs text-slate-500">{formatDateTime(a.date)}</p>
                        </div>
                        <ScoreBadge score={a.score} />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </Card>

            <div className="min-w-0 space-y-5 lg:col-span-2">
              <Card>
                <CardHeader icon={Lightbulb} tone="amber" title="Recommendations" subtitle="From your latest analysis & interview" />
                {data.recommendations.length ? (
                  <ul className="space-y-2.5">
                    {data.recommendations.map((r, i) => (
                      <li key={i} className="rounded-xl border border-white/[0.05] bg-white/[0.02] p-3">
                        <Badge tone={r.source === 'resume' ? 'indigo' : 'green'}>{r.source === 'resume' ? 'Resume' : 'Interview'}</Badge>
                        <p className="mt-1.5 text-[13.5px] text-slate-200">{r.text}</p>
                        {r.detail && <p className="mt-1 text-xs leading-relaxed text-slate-500">{r.detail}</p>}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-[13px] text-slate-500">Complete a resume analysis or interview to get personalized recommendations.</p>
                )}
                {data.topicsToStudy.length > 0 && (
                  <div className="mt-5 border-t border-white/[0.06] pt-4">
                    <p className="eyebrow mb-2.5 flex items-center gap-1.5">
                      <BookOpen className="h-3.5 w-3.5" aria-hidden /> Topics to study
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {data.topicsToStudy.map((t) => (
                        <Badge key={t}>{t}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </Card>
              {recentResumes.length > 0 && (
                <Card>
                  <CardHeader icon={FileText} title="Recent resumes" />
                  <ul className="space-y-1">
                    {recentResumes.map((r) => (
                      <li key={r.id}>
                        <Link to={`/history/resume/${r.id}`} className="-mx-2 flex items-center justify-between gap-3 rounded-lg px-2 py-2 text-[13px] text-slate-300 transition hover:bg-white/[0.03]">
                          <span className="truncate">{r.title}</span>
                          <ScoreBadge score={r.score} />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
