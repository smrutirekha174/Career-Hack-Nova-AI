import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Eye, MessagesSquare, FileText, TrendingUp, ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';
import { PageHeader } from '../layouts/AppLayout';
import { Card, CardHeader } from '../components/ui/Card';
import Button from '../components/ui/Button';
import { Badge, ScoreBadge } from '../components/ui/Score';
import { EmptyState, ErrorState, Skeleton } from '../components/ui/Feedback';
import { ConfirmDialog } from '../components/ui/Dialog';
import TrendChart from '../components/TrendChart';
import { useAsync } from '../hooks/useAsync';
import { interviewService } from '../services/interviewService';
import { resumeService } from '../services/resumeService';
import { useToast } from '../context/ToastContext';
import { formatDate, LABELS } from '../utils/format';

function Delta({ value }) {
  if (value === null || value === undefined) return <span className="text-xs text-slate-600">—</span>;
  const Icon = value > 0 ? ArrowUpRight : value < 0 ? ArrowDownRight : Minus;
  const cls = value > 0 ? 'text-emerald-300' : value < 0 ? 'text-rose-300' : 'text-slate-400';
  return (
    <span className={`inline-flex items-center gap-0.5 text-xs font-medium ${cls}`} title="Change vs. your previous completed attempt">
      <Icon className="h-3.5 w-3.5" aria-hidden />
      {value > 0 ? `+${value}` : value}
    </span>
  );
}

/** Delete flow with an accessible confirmation dialog. */
function useDelete(remove, onDone, label) {
  const toast = useToast();
  const [pending, setPending] = useState(null); // { id, name }
  const [busy, setBusy] = useState(false);
  const ask = (id, name) => setPending({ id, name });
  const confirm = async () => {
    setBusy(true);
    try {
      await remove(pending.id);
      onDone(pending.id);
      toast.success(`${label[0].toUpperCase()}${label.slice(1)} deleted`);
      setPending(null);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };
  const dialog = (
    <ConfirmDialog
      open={!!pending}
      title={`Delete this ${label}?`}
      description={`“${pending?.name || ''}” and its feedback will be permanently removed. This cannot be undone.`}
      confirmLabel="Delete"
      loading={busy}
      onConfirm={confirm}
      onCancel={() => setPending(null)}
    />
  );
  return { ask, busyId: busy ? pending?.id : null, dialog };
}

function InterviewHistory() {
  const { data, loading, error, reload, setData } = useAsync(() => interviewService.list(), []);
  const del = useDelete(interviewService.remove, (id) => setData(data.filter((x) => x.id !== id)), 'interview');

  const rows = useMemo(() => {
    if (!data) return [];
    const completed = [...data].filter((d) => d.status === 'completed').reverse();
    const deltas = new Map();
    completed.forEach((d, i) => deltas.set(d.id, i ? d.finalScore - completed[i - 1].finalScore : null));
    return data.map((d) => ({ ...d, delta: deltas.get(d.id) ?? null }));
  }, [data]);

  const trend = useMemo(() => (data || []).filter((d) => d.status === 'completed').map((d) => ({ score: d.finalScore, date: d.completedAt || d.createdAt })).reverse(), [data]);

  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (loading && !data) return <Skeleton className="h-72" />;
  if (!rows.length)
    return (
      <EmptyState
        icon={MessagesSquare}
        title="No interviews yet"
        description="Your mock interviews, scores and feedback will be saved here."
        action={<Link to="/interview" className="inline-flex h-10 items-center rounded-[10px] bg-brand-500 px-4 text-sm font-medium text-white hover:bg-brand-400">Start a mock interview</Link>}
      />
    );

  return (
    <div className="space-y-5">
      {del.dialog}
      <Card>
        <CardHeader icon={TrendingUp} title="Performance across attempts" subtitle="Overall score of each completed interview" />
        <TrendChart points={trend} label="Interview score trend" color="#c084fc" />
      </Card>
      <Card className="!p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-white/[0.06] bg-white/[0.015] text-[11px] uppercase tracking-[0.1em] text-slate-500">
              <tr>
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium">Role</th>
                <th className="px-5 py-3 font-medium">Type</th>
                <th className="px-5 py-3 font-medium">Questions</th>
                <th className="px-5 py-3 font-medium">Score</th>
                <th className="px-5 py-3 font-medium">Δ</th>
                <th className="px-5 py-3 font-medium sr-only">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {rows.map((r) => (
                <tr key={r.id} className="align-top hover:bg-white/[0.02]">
                  <td className="whitespace-nowrap px-5 py-4 text-slate-400">{formatDate(r.createdAt)}</td>
                  <td className="px-5 py-4">
                    <p className="font-medium text-slate-100">{r.role}</p>
                    {r.feedbackSummary && <p className="mt-1 line-clamp-2 max-w-sm text-xs text-slate-500">{r.feedbackSummary}</p>}
                  </td>
                  <td className="px-5 py-4">
                    <Badge>{LABELS[r.interviewType]}</Badge>
                    <p className="mt-1 text-xs text-slate-500">{LABELS[r.difficulty]}</p>
                  </td>
                  <td className="px-5 py-4 text-slate-400">
                    {r.answeredCount}/{r.questionCount}
                  </td>
                  <td className="px-5 py-4">
                    <ScoreBadge score={r.status === 'completed' ? r.finalScore : null} />
                    {r.readinessLevel && <p className="mt-1 text-xs text-slate-500">{LABELS[r.readinessLevel]}</p>}
                  </td>
                  <td className="px-5 py-4">
                    <Delta value={r.delta} />
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-1">
                      <Link to={`/interview/${r.id}`} className="inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-medium text-slate-300 hover:bg-white/5">
                        <Eye className="h-3.5 w-3.5" aria-hidden /> {r.status === 'completed' ? 'View' : 'Resume'}
                      </Link>
                      <Button variant="ghost" size="sm" icon={Trash2} loading={del.busyId === r.id} onClick={() => del.ask(r.id, r.role)} aria-label={`Delete interview for ${r.role}`} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function ResumeHistory() {
  const { data, loading, error, reload, setData } = useAsync(() => resumeService.list(), []);
  const del = useDelete(resumeService.remove, (id) => setData(data.filter((x) => x.id !== id)), 'report');

  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (loading && !data) return <Skeleton className="h-72" />;
  if (!data.length)
    return (
      <EmptyState
        icon={FileText}
        title="No resume reports yet"
        description="Analyses and tailored resumes you generate are saved here."
        action={<Link to="/analyzer" className="inline-flex h-10 items-center rounded-[10px] bg-brand-500 px-4 text-sm font-medium text-white hover:bg-brand-400">Analyze a resume</Link>}
      />
    );

  return (
    <>
    {del.dialog}
    <ul className="grid gap-3 sm:grid-cols-2">
      {data.map((r) => (
        <li key={r.id}>
          <Card interactive className="!p-4 flex items-center gap-4">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/5 text-brand-300">
              <FileText className="h-5 w-5" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-100">
                {r.kind === 'analysis' ? r.fileName : [r.targetRole, r.company].filter(Boolean).join(' @ ') || r.fileName}
              </p>
              <p className="text-xs text-slate-500">
                {r.kind === 'analysis' ? 'Resume analysis' : 'Tailored resume'} · {formatDate(r.createdAt)}
              </p>
            </div>
            <ScoreBadge score={r.score} />
            <Link to={`/history/resume/${r.id}`} className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white" aria-label="View report">
              <Eye className="h-4 w-4" />
            </Link>
            <Button variant="ghost" size="sm" icon={Trash2} loading={del.busyId === r.id} onClick={() => del.ask(r.id, r.kind === 'analysis' ? r.fileName : [r.targetRole, r.company].filter(Boolean).join(' @ ') || r.fileName)} aria-label="Delete report" />
          </Card>
        </li>
      ))}
    </ul>
    </>
  );
}

export default function HistoryPage() {
  const [tab, setTab] = useState('interviews');
  return (
    <>
      <PageHeader eyebrow="Your data" title="History" description="Review past sessions, compare progress across attempts and manage your data." />
      <div className="mb-6 inline-flex gap-1 rounded-[11px] border border-white/[0.07] bg-ink-950/50 p-1" role="tablist" aria-label="History type">
        {[
          ['interviews', 'Mock interviews', MessagesSquare],
          ['resume', 'Resume reports', FileText],
        ].map(([key, label, Icon]) => (
          <button key={key} role="tab" aria-selected={tab === key} onClick={() => setTab(key)} className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${tab === key ? 'bg-white/[0.08] text-white' : 'text-slate-400 hover:text-white'}`}>
            <Icon className="h-4 w-4" aria-hidden /> {label}
          </button>
        ))}
      </div>
      {tab === 'interviews' ? <InterviewHistory /> : <ResumeHistory />}
    </>
  );
}
