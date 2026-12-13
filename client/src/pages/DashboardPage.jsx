import { Link } from 'react-router-dom';
import { FileSearch, Wand2, MessagesSquare, ArrowRight, Check } from 'lucide-react';
import { PageHeader } from '../layouts/AppLayout';
import { Card, CardHeader } from '../components/ui/Card';
import { Skeleton, ErrorState } from '../components/ui/Feedback';
import { ScoreBadge } from '../components/ui/Score';
import TrendChart from '../components/TrendChart';
import { useAsync } from '../hooks/useAsync';
import { dashboardService } from '../services/interviewService';
import { useAuth } from '../context/AuthContext';
import { formatDateTime } from '../utils/format';

const ACTIONS = [
  { to: '/analyzer', icon: FileSearch, title: 'Analyze a resume', text: 'Score and section-by-section report' },
  { to: '/tailor', icon: Wand2, title: 'Tailor for a job', text: 'Compare against a job description' },
  { to: '/interview', icon: MessagesSquare, title: 'Start a mock interview', text: '3–10 questions with feedback' },
];
const TYPE_LABEL = { resume_analysis: 'Analysis', resume_tailor: 'Tailored', interview: 'Interview' };
const activityLink = (a) => (a.type === 'interview' ? `/interview/${a.id}` : `/history/resume/${a.id}`);

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

function Actions() {
  return (
    <div className="mb-6 grid divide-y divide-white/[0.06] overflow-hidden rounded-[var(--radius-card)] border border-white/[0.07] bg-ink-850 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
      {ACTIONS.map(({ to, icon: Icon, title, text }) => (
        <Link key={to} to={to} className="group flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-white/[0.03]">
          <Icon className="h-4 w-4 shrink-0 text-zinc-500" aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="text-[13.5px] font-medium text-zinc-100">{title}</p>
            <p className="truncate text-[12.5px] text-zinc-500">{text}</p>
          </div>
          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-zinc-600 transition-colors group-hover:text-zinc-300" aria-hidden />
        </Link>
      ))}
    </div>
  );
}

function Metrics({ stats }) {
  const items = [
    ['Latest resume score', stats.latestResumeScore, `${stats.resumeAnalyses} ${stats.resumeAnalyses === 1 ? 'analysis' : 'analyses'}`],
    ['Tailored resumes', stats.tailoredResumes, 'Job-specific drafts'],
    ['Interviews completed', stats.interviewsCompleted, stats.interviewsInProgress ? `${stats.interviewsInProgress} in progress` : '—'],
    ['Avg. interview score', stats.averageInterviewScore, 'Completed sessions'],
  ];
  return (
    <dl className="mb-6 grid grid-cols-2 overflow-hidden rounded-[var(--radius-card)] border border-white/[0.07] bg-ink-850 lg:grid-cols-4">
      {items.map(([label, value, hint], i) => (
        <div key={label} className={`px-4 py-4 ${i % 2 ? 'border-l' : ''} ${i >= 2 ? 'border-t lg:border-t-0' : ''} ${i === 2 ? 'lg:border-l' : ''} border-white/[0.06]`}>
          <dt className="text-[12.5px] text-zinc-500">{label}</dt>
          <dd className="mt-1 tabular text-[22px] font-semibold leading-tight text-zinc-50">{value ?? '—'}</dd>
          <dd className="mt-0.5 text-[12px] text-zinc-600">{hint}</dd>
        </div>
      ))}
    </dl>
  );
}

function GettingStarted() {
  const steps = [
    ['/analyzer', 'Analyze your resume', 'Upload a PDF or DOCX for a scored review.'],
    ['/tailor', 'Tailor it to a job', 'Paste a job description to see which keywords are missing.'],
    ['/interview', 'Rehearse an interview', 'Answer 3–10 questions for your target role.'],
  ];
  return (
    <Card>
      <CardHeader title="Getting started" subtitle="Your dashboard fills in with real results as you use the tools." />
      <ol className="divide-y divide-white/[0.06] border-t border-white/[0.06]">
        {steps.map(([to, title, text], i) => (
          <li key={to}>
            <Link to={to} className="group flex items-center gap-4 py-3">
              <span className="tabular grid h-6 w-6 shrink-0 place-items-center rounded border border-white/[0.12] text-[12px] text-zinc-400">{i + 1}</span>
              <div className="min-w-0 flex-1">
                <p className="text-[13.5px] font-medium text-zinc-100">{title}</p>
                <p className="text-[12.5px] text-zinc-500">{text}</p>
              </div>
              <ArrowRight className="h-3.5 w-3.5 text-zinc-600 group-hover:text-zinc-300" aria-hidden />
            </Link>
          </li>
        ))}
      </ol>
    </Card>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useAsync(() => dashboardService.get(), []);
  const first = user?.name?.split(' ')[0];
  const isNew = data && !data.activity.length;

  return (
    <>
      <PageHeader title={`${greeting()}, ${first}`} description="Your recent work and where to focus next." />
      <Actions />

      {error && <ErrorState error={error} onRetry={reload} title="Could not load your dashboard" />}
      {loading && !data && (
        <div className="space-y-4">
          <Skeleton className="h-[92px]" />
          <Skeleton className="h-64" />
        </div>
      )}
      {isNew && <GettingStarted />}

      {data && !isNew && (
        <>
          <Metrics stats={data.stats} />

          <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
            <div className="min-w-0 space-y-6">
              <Card className="!p-0">
                <div className="flex items-center justify-between px-5 pb-3 pt-4">
                  <h3 className="text-[14px] font-semibold">Recent activity</h3>
                  <Link to="/history" className="text-[13px] text-zinc-400 hover:text-zinc-100">
                    View all
                  </Link>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full table-fixed text-left text-[13px]">
                    <thead className="border-y border-white/[0.06] text-[12px] text-zinc-500">
                      <tr>
                        <th className="hidden w-[104px] px-5 py-2 font-normal sm:table-cell">Type</th>
                        <th className="py-2 pl-5 pr-2 font-normal sm:pl-2">Item</th>
                        <th className="w-[112px] px-2 py-2 font-normal sm:w-[132px]">Date</th>
                        <th className="w-[88px] px-5 py-2 text-right font-normal">Score</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05]">
                      {data.activity.map((a) => (
                        <tr key={`${a.type}-${a.id}`} className="hover:bg-white/[0.02]">
                          <td className="hidden whitespace-nowrap px-5 py-2.5 text-zinc-500 sm:table-cell">{TYPE_LABEL[a.type]}</td>
                          <td className="py-2.5 pl-5 pr-2 sm:pl-2">
                            <Link to={activityLink(a)} className="block truncate text-zinc-200 hover:underline hover:decoration-white/30 hover:underline-offset-4">
                              {a.title}
                            </Link>
                          </td>
                          <td className="whitespace-nowrap px-2 py-2.5 text-zinc-500">{formatDateTime(a.date)}</td>
                          <td className="whitespace-nowrap px-5 py-2.5 text-right">
                            <ScoreBadge score={a.score} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>

              <Card>
                <CardHeader title="Progress" subtitle="Scores from your resume analyses and completed interviews" />
                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <p className="mb-2 text-[12.5px] text-zinc-400">Resume score</p>
                    <TrendChart points={data.resumeScores} label="Resume scores" color="#a1a1aa" />
                  </div>
                  <div>
                    <p className="mb-2 text-[12.5px] text-zinc-400">Interview score</p>
                    <TrendChart points={data.interviewScores} label="Interview scores" color="#6f9afa" />
                  </div>
                </div>
              </Card>
            </div>

            <div className="min-w-0 space-y-6">
              <Card>
                <CardHeader title="What to work on" subtitle="From your latest analysis and interview" />
                {data.recommendations.length ? (
                  <ul className="divide-y divide-white/[0.06] border-t border-white/[0.06]">
                    {data.recommendations.map((r, i) => (
                      <li key={i} className="py-3">
                        <p className="text-[12px] text-zinc-500">{r.source === 'resume' ? 'Resume' : 'Interview'}</p>
                        <p className="mt-0.5 text-[13.5px] text-zinc-200">{r.text}</p>
                        {r.detail && <p className="mt-0.5 text-[12.5px] text-zinc-500">{r.detail}</p>}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-[13px] text-zinc-500">Complete an analysis or interview to see recommendations.</p>
                )}
              </Card>
              {data.topicsToStudy.length > 0 && (
                <Card>
                  <CardHeader title="Topics to study" />
                  <ul className="space-y-1.5">
                    {data.topicsToStudy.map((t) => (
                      <li key={t} className="flex items-center gap-2 text-[13px] text-zinc-300">
                        <Check className="h-3.5 w-3.5 text-zinc-600" aria-hidden /> {t}
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}
