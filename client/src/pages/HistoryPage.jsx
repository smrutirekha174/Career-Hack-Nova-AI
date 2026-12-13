import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, MessagesSquare, FileText, Wand2, ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';
import { PageHeader } from '../layouts/AppLayout';
import Button from '../components/ui/Button';
import { ScoreBadge } from '../components/ui/Score';
import { EmptyState, ErrorState, Skeleton } from '../components/ui/Feedback';
import { ConfirmDialog } from '../components/ui/Dialog';
import TrendChart from '../components/TrendChart';
import { useAsync } from '../hooks/useAsync';
import { interviewService } from '../services/interviewService';
import { resumeService } from '../services/resumeService';
import { useToast } from '../context/ToastContext';
import { formatDate, LABELS, scoreTone } from '../utils/format';

function Delta({ value }) {
  if (value === null || value === undefined) return <span className="text-xs text-slate-400">—</span>;
  const Icon = value > 0 ? ArrowUpRight : value < 0 ? ArrowDownRight : Minus;
  const cls = value > 0 ? 'text-emerald-600' : value < 0 ? 'text-red-600' : 'text-slate-600';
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
  if (loading && !data) return <Skeleton className="h-80" />;
  if (!rows.length)
    return (
      <EmptyState
        art
        icon={MessagesSquare}
        title="No interviews yet"
        description="Your mock interviews, scores and feedback will be saved here."
        action={<Button as={Link} to="/interview" variant="dark">Start a mock interview</Button>}
      />
    );

  const completed = rows.filter((r) => r.status === 'completed');
  const best = completed.length ? Math.max(...completed.map((r) => r.finalScore)) : null;
  const latest = completed.length ? completed[0].finalScore : null;

  return (
    <div className="space-y-10">
      {del.dialog}
      <section className="surface grid overflow-hidden lg:grid-cols-[minmax(0,1fr)_260px]" aria-label="Performance across attempts">
        <div className="p-6">
          <p className="text-[14px] font-semibold text-slate-900">Performance across attempts</p>
          <p className="mt-0.5 text-[13px] text-slate-500">Overall score of each completed interview</p>
          <div className="mt-6">
            <TrendChart points={trend} label="Interview score trend" color="#2f57e4" height={130} />
          </div>
        </div>
        <dl className="grid grid-cols-3 gap-px border-t border-slate-200 bg-slate-200 lg:grid-cols-1 lg:border-l lg:border-t-0">
          {[
            ['Latest', latest],
            ['Best', best],
            ['Attempts', rows.length],
          ].map(([k, v]) => (
            <div key={k} className="flex flex-col justify-center bg-slate-50 px-6 py-5">
              <dt className="text-[12px] text-slate-500">{k}</dt>
              <dd className={`display-num mt-1 text-[32px] leading-none ${k !== 'Attempts' && typeof v === 'number' ? scoreTone(v).text : 'text-slate-900'}`}>{v ?? '—'}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-[13.5px]">
            <thead className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
              <tr>
                <th className="px-6 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Role</th>
                <th className="px-4 py-3 font-semibold">Format</th>
                <th className="px-4 py-3 font-semibold">Answered</th>
                <th className="px-4 py-3 font-semibold">Score</th>
                <th className="px-4 py-3 font-semibold">Change</th>
                <th className="px-6 py-3">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r) => (
                <tr key={r.id} className="align-top transition-colors hover:bg-slate-50/70">
                  <td className="whitespace-nowrap px-6 py-4 text-slate-500">{formatDate(r.createdAt)}</td>
                  <td className="px-4 py-4">
                    <Link to={`/interview/${r.id}`} className="font-medium text-slate-900 hover:text-brand-700">
                      {r.role}
                    </Link>
                    {r.feedbackSummary && <p className="mt-1 line-clamp-2 max-w-sm text-[12.5px] leading-relaxed text-slate-500">{r.feedbackSummary}</p>}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4">
                    <span className="text-slate-700">{LABELS[r.interviewType]}</span>
                    <span className="text-slate-400"> · {LABELS[r.difficulty]}</span>
                  </td>
                  <td className="tabular px-4 py-4 text-slate-600">
                    {r.answeredCount}/{r.questionCount}
                  </td>
                  <td className="px-4 py-4">
                    <ScoreBadge score={r.status === 'completed' ? r.finalScore : null} />
                    {r.readinessLevel && <p className="mt-1.5 text-[12px] text-slate-500">{LABELS[r.readinessLevel]}</p>}
                  </td>
                  <td className="px-4 py-4">
                    <Delta value={r.delta} />
                  </td>
                  <td className="px-6 py-3.5">
                    <div className="flex justify-end gap-1">
                      <Button as={Link} to={`/interview/${r.id}`} variant="secondary" size="sm">
                        {r.status === 'completed' ? 'View' : 'Continue'}
                      </Button>
                      <Button variant="ghost" size="icon" icon={Trash2} loading={del.busyId === r.id} onClick={() => del.ask(r.id, r.role)} aria-label={`Delete interview for ${r.role}`} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function ResumeHistory() {
  const { data, loading, error, reload, setData } = useAsync(() => resumeService.list(), []);
  const del = useDelete(resumeService.remove, (id) => setData(data.filter((x) => x.id !== id)), 'report');

  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (loading && !data) return <Skeleton className="h-80" />;
  if (!data.length)
    return (
      <EmptyState
        art
        icon={FileText}
        title="No resume reports yet"
        description="Analyses and tailored resumes you generate are saved here."
        action={<Button as={Link} to="/analyzer" variant="dark">Analyze a resume</Button>}
      />
    );

  return (
    <>
    {del.dialog}
    <div className="surface overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] table-fixed text-left text-[13.5px]">
          <thead className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
            <tr>
              <th className="px-6 py-3 font-semibold">Report</th>
              <th className="w-[120px] px-3 py-3 font-semibold">Type</th>
              <th className="w-[130px] px-3 py-3 font-semibold">Date</th>
              <th className="w-[96px] px-3 py-3 text-right font-semibold">Score</th>
              <th className="w-[72px] px-6 py-3"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.map((r) => {
              const name = r.kind === 'analysis' ? r.fileName : [r.targetRole, r.company].filter(Boolean).join(' at ') || r.fileName;
              return (
                <tr key={r.id} className="transition-colors hover:bg-slate-50/70">
                  <td className="px-6 py-3.5">
                    <Link to={`/history/resume/${r.id}`} className="flex items-center gap-3 font-medium text-slate-900 hover:text-brand-700">
                      <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${r.kind === 'analysis' ? 'bg-navy-900 text-white' : 'bg-brand-50 text-brand-600 ring-1 ring-inset ring-brand-100'}`}>
                        {r.kind === 'analysis' ? <FileText className="h-4 w-4" aria-hidden /> : <Wand2 className="h-4 w-4" aria-hidden />}
                      </span>
                      <span className="truncate">{name}</span>
                    </Link>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3.5 text-slate-500">{r.kind === 'analysis' ? 'Analysis' : 'Tailored draft'}</td>
                  <td className="whitespace-nowrap px-3 py-3.5 text-slate-500">{formatDate(r.createdAt)}</td>
                  <td className="whitespace-nowrap px-3 py-3.5 text-right">
                    <ScoreBadge score={r.score} />
                  </td>
                  <td className="px-6 py-3.5 text-right">
                    <Button variant="ghost" size="icon" icon={Trash2} loading={del.busyId === r.id} onClick={() => del.ask(r.id, name)} aria-label={`Delete ${name}`} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
    </>
  );
}

export default function HistoryPage() {
  const [tab, setTab] = useState('interviews');
  return (
    <>
      <PageHeader eyebrow="Workspace" title="History" description="Every interview and resume report you’ve saved. Compare attempts, reopen feedback or delete your data." />
      <div className="mb-8 inline-flex rounded-[11px] bg-slate-200/60 p-1" role="tablist" aria-label="History type">
        {[
          ['interviews', 'Mock interviews'],
          ['resume', 'Resume reports'],
        ].map(([key, label]) => (
          <button key={key} role="tab" aria-selected={tab === key} onClick={() => setTab(key)} className={`rounded-[8px] px-4 py-2 text-[13.5px] font-medium transition-colors ${tab === key ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgb(18_23_35/0.1)]' : 'text-slate-500 hover:text-slate-800'}`}>
            {label}
          </button>
        ))}
      </div>
      {tab === 'interviews' ? <InterviewHistory /> : <ResumeHistory />}
    </>
  );
}
