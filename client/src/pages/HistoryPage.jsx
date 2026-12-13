import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, MessagesSquare, FileText, ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';
import { PageHeader } from '../layouts/AppLayout';
import { Card, CardHeader } from '../components/ui/Card';
import Button from '../components/ui/Button';
import { ScoreBadge } from '../components/ui/Score';
import { EmptyState, ErrorState, Skeleton } from '../components/ui/Feedback';
import { ConfirmDialog } from '../components/ui/Dialog';
import TrendChart from '../components/TrendChart';
import { useAsync } from '../hooks/useAsync';
import { interviewService } from '../services/interviewService';
import { resumeService } from '../services/resumeService';
import { useToast } from '../context/ToastContext';
import { formatDate, LABELS } from '../utils/format';

function Delta({ value }) {
  if (value === null || value === undefined) return <span className="text-xs text-zinc-600">—</span>;
  const Icon = value > 0 ? ArrowUpRight : value < 0 ? ArrowDownRight : Minus;
  const cls = value > 0 ? 'text-emerald-400' : value < 0 ? 'text-red-400' : 'text-zinc-400';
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
        action={<Link to="/interview" className="inline-flex h-9 items-center rounded-md bg-brand-500 px-3.5 text-[13.5px] font-medium text-white hover:bg-brand-600">Start a mock interview</Link>}
      />
    );

  return (
    <div className="space-y-6">
      {del.dialog}
      <Card>
        <CardHeader title="Performance across attempts" subtitle="Overall score of each completed interview" />
        <TrendChart points={trend} label="Interview score trend" color="#c084fc" />
      </Card>
      <Card className="!p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-[13px]">
            <thead className="border-b border-white/[0.06] text-[12px] text-zinc-500">
              <tr>
                <th className="px-5 py-2.5 font-normal">Date</th>
                <th className="px-5 py-2.5 font-normal">Role</th>
                <th className="px-5 py-2.5 font-normal">Type</th>
                <th className="px-5 py-2.5 font-normal">Questions</th>
                <th className="px-5 py-2.5 font-normal">Score</th>
                <th className="px-5 py-2.5 font-normal">Δ</th>
                <th className="px-5 py-2.5 font-normal sr-only">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {rows.map((r) => (
                <tr key={r.id} className="align-top hover:bg-white/[0.02]">
                  <td className="whitespace-nowrap px-5 py-4 text-zinc-400">{formatDate(r.createdAt)}</td>
                  <td className="px-5 py-3">
                    <p className="text-zinc-100">{r.role}</p>
                    {r.feedbackSummary && <p className="mt-1 line-clamp-2 max-w-sm text-xs text-zinc-500">{r.feedbackSummary}</p>}
                  </td>
                  <td className="px-5 py-3">
                    <span className="text-zinc-300">{LABELS[r.interviewType]}</span>
                    <span className="text-zinc-600"> · {LABELS[r.difficulty]}</span>
                  </td>
                  <td className="px-5 py-3 text-zinc-400">
                    {r.answeredCount}/{r.questionCount}
                  </td>
                  <td className="px-5 py-3">
                    <ScoreBadge score={r.status === 'completed' ? r.finalScore : null} />
                    {r.readinessLevel && <p className="mt-1 text-xs text-zinc-500">{LABELS[r.readinessLevel]}</p>}
                  </td>
                  <td className="px-5 py-3">
                    <Delta value={r.delta} />
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-1">
                      <Link to={`/interview/${r.id}`} className="inline-flex h-7 items-center rounded px-2 text-[12.5px] text-zinc-300 hover:bg-white/[0.06]">
                        {r.status === 'completed' ? 'View' : 'Continue'}
                      </Link>
                      <Button variant="ghost" size="xs" icon={Trash2} loading={del.busyId === r.id} onClick={() => del.ask(r.id, r.role)} aria-label={`Delete interview for ${r.role}`} />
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
        action={<Link to="/analyzer" className="inline-flex h-9 items-center rounded-md bg-brand-500 px-3.5 text-[13.5px] font-medium text-white hover:bg-brand-600">Analyze a resume</Link>}
      />
    );

  return (
    <>
    {del.dialog}
    <Card className="!p-0">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] table-fixed text-left text-[13px]">
          <thead className="border-b border-white/[0.06] text-[12px] text-zinc-500">
            <tr>
              <th className="px-5 py-2.5 font-normal">Report</th>
              <th className="w-[96px] px-2 py-2.5 font-normal">Type</th>
              <th className="w-[120px] px-2 py-2.5 font-normal">Date</th>
              <th className="w-[80px] px-2 py-2.5 text-right font-normal">Score</th>
              <th className="w-[64px] px-5 py-2.5"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05]">
            {data.map((r) => {
              const name = r.kind === 'analysis' ? r.fileName : [r.targetRole, r.company].filter(Boolean).join(' at ') || r.fileName;
              return (
                <tr key={r.id} className="hover:bg-white/[0.02]">
                  <td className="px-5 py-2.5">
                    <Link to={`/history/resume/${r.id}`} className="block truncate text-zinc-200 hover:underline hover:decoration-white/30 hover:underline-offset-4">
                      {name}
                    </Link>
                  </td>
                  <td className="whitespace-nowrap px-2 py-2.5 text-zinc-500">{r.kind === 'analysis' ? 'Analysis' : 'Tailored'}</td>
                  <td className="whitespace-nowrap px-2 py-2.5 text-zinc-500">{formatDate(r.createdAt)}</td>
                  <td className="whitespace-nowrap px-2 py-2.5 text-right">
                    <ScoreBadge score={r.score} />
                  </td>
                  <td className="px-5 py-2.5 text-right">
                    <Button variant="ghost" size="xs" icon={Trash2} loading={del.busyId === r.id} onClick={() => del.ask(r.id, name)} aria-label={`Delete ${name}`} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
    </>
  );
}

export default function HistoryPage() {
  const [tab, setTab] = useState('interviews');
  return (
    <>
      <PageHeader title="History" description="Past interviews and resume reports. Compare attempts or delete your data." />
      <div className="-mt-2 mb-6 flex gap-5 border-b border-white/[0.06]" role="tablist" aria-label="History type">
        {[
          ['interviews', 'Mock interviews'],
          ['resume', 'Resume reports'],
        ].map(([key, label]) => (
          <button key={key} role="tab" aria-selected={tab === key} onClick={() => setTab(key)} className={`-mb-px border-b-2 pb-2.5 text-[13.5px] transition-colors ${tab === key ? 'border-zinc-100 text-zinc-100' : 'border-transparent text-zinc-500 hover:text-zinc-200'}`}>
            {label}
          </button>
        ))}
      </div>
      {tab === 'interviews' ? <InterviewHistory /> : <ResumeHistory />}
    </>
  );
}
