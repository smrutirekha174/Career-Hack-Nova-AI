import { useState } from 'react';
import { FileDown, Target, KeyRound, GitCompare, ShieldAlert, Lightbulb, RotateCcw, Copy, PencilLine, Columns2, ArrowRight } from 'lucide-react';
import { Card, CardHeader, SectionLabel } from '../ui/Card';
import { ScoreRing, Badge } from '../ui/Score';
import Button from '../ui/Button';
import { resumeService } from '../../services/resumeService';
import { useToast } from '../../context/ToastContext';
import { downloadBlob, scoreTone } from '../../utils/format';

export default function TailorResult({ record, originalText }) {
  const r = record.result;
  const toast = useToast();
  const [draft, setDraft] = useState(r.tailoredResume);
  const [view, setView] = useState('edit');
  const [exporting, setExporting] = useState(false);
  const total = r.matchedKeywords.length + r.missingKeywords.length;
  const coverage = total ? Math.round((r.matchedKeywords.length / total) * 100) : null;

  const exportPdf = async () => {
    if (draft.trim().length < 20) return toast.error('The resume is too short to export');
    setExporting(true);
    try {
      const name = ['resume', record.targetRole, record.company].filter(Boolean).join(' ').replace(/[^\w\- ]/g, '').slice(0, 60);
      const blob = await resumeService.exportPdf(draft, name);
      downloadBlob(blob, `${name.trim().replace(/\s+/g, '-') || 'tailored-resume'}.pdf`);
      toast.success('PDF downloaded');
    } catch (err) {
      toast.error(err.message || 'Export failed');
    } finally {
      setExporting(false);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(draft);
      toast.success('Copied to clipboard');
    } catch {
      toast.error('Copy failed — select the text manually');
    }
  };

  const VIEWS = [
    ['edit', 'Edit', PencilLine],
    ['compare', 'Compare', Columns2],
  ];

  return (
    <div className="space-y-5 animate-slide-up">
      <Card className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full blur-3xl" style={{ background: scoreTone(r.matchScore).hex, opacity: 0.08 }} />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center">
          <ScoreRing score={r.matchScore} size={140} stroke={10} label="Job match" sublabel={scoreTone(r.matchScore).label} />
          <div className="min-w-0 flex-1">
            <p className="eyebrow mb-1.5">
              {record.targetRole || 'Target role'}
              {record.company ? ` · ${record.company}` : ''}
            </p>
            <p className="text-[14.5px] leading-relaxed text-slate-200">{r.matchSummary}</p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs">
              <Badge tone="green">{r.matchedKeywords.length} keyword{r.matchedKeywords.length === 1 ? "" : "s"} matched</Badge>
              <Badge tone="amber">{r.missingKeywords.length} missing</Badge>
              {coverage !== null && <Badge tone="slate">{coverage}% keyword coverage</Badge>}
            </div>
            <p className="mt-3 text-xs text-slate-500">The match score rates your original resume against this job description.</p>
          </div>
        </div>
      </Card>

      <Card className="!p-0 overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-white/[0.06] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-3">
            <Target className="h-[18px] w-[18px] text-brand-300" aria-hidden />
            <div>
              <h3 className="text-[15px] font-semibold">Tailored resume</h3>
              <p className="text-xs text-slate-500">Edit freely. CAPS headings and “- ” bullets are formatted in the PDF.</p>
            </div>
          </div>
          <div className="flex gap-1 rounded-[10px] border border-white/[0.07] bg-ink-950/50 p-1" role="tablist" aria-label="View mode">
            {VIEWS.map(([v, label, Icon]) => (
              <button key={v} role="tab" aria-selected={view === v} onClick={() => setView(v)} className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${view === v ? 'bg-white/[0.08] text-white' : 'text-slate-400 hover:text-white'}`}>
                <Icon className="h-3.5 w-3.5" aria-hidden /> {label}
              </button>
            ))}
          </div>
        </div>
        <div className="p-5 sm:p-6">
          {view === 'edit' ? (
            <textarea value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={30000} aria-label="Tailored resume text" spellCheck className="field-base min-h-[34rem] font-mono text-[12.5px] leading-[1.7]" />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <SectionLabel>Original</SectionLabel>
                <pre className="max-h-[34rem] overflow-auto whitespace-pre-wrap rounded-xl border border-white/[0.05] bg-ink-950/60 p-4 font-sans text-[13px] leading-relaxed text-slate-400">{originalText || 'The original text is only available in the session where it was uploaded.'}</pre>
              </div>
              <div>
                <SectionLabel className="!text-brand-300">Tailored</SectionLabel>
                <pre className="max-h-[34rem] overflow-auto whitespace-pre-wrap rounded-xl border border-brand-400/20 bg-brand-500/[0.04] p-4 font-sans text-[13px] leading-relaxed text-slate-200">{draft}</pre>
              </div>
            </div>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Button icon={FileDown} loading={exporting} onClick={exportPdf}>
              Export PDF
            </Button>
            <Button variant="secondary" icon={Copy} onClick={copy}>
              Copy text
            </Button>
            {draft !== r.tailoredResume && (
              <Button variant="ghost" icon={RotateCcw} onClick={() => setDraft(r.tailoredResume)}>
                Revert edits
              </Button>
            )}
            <span className="ml-auto text-xs tabular text-slate-500">{draft.length.toLocaleString()} characters</span>
          </div>
        </div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader icon={KeyRound} tone="sky" title="Keyword optimization" />
          <SectionLabel>Matched in your resume</SectionLabel>
          <div className="mb-5 flex flex-wrap gap-1.5">
            {r.matchedKeywords.length ? r.matchedKeywords.map((k) => <Badge key={k} tone="green">{k}</Badge>) : <span className="text-[13px] text-slate-500">None found</span>}
          </div>
          <SectionLabel>Missing or weakly represented</SectionLabel>
          <div className="flex flex-wrap gap-1.5">
            {r.missingKeywords.length ? r.missingKeywords.map((k) => <Badge key={k} tone="amber">{k}</Badge>) : <span className="text-[13px] text-slate-500">No major gaps</span>}
          </div>
        </Card>

        <Card className="!border-amber-400/20">
          <CardHeader icon={ShieldAlert} tone="amber" title="Needs your verification" subtitle="Add these only if they are true — they were NOT added to your resume" />
          {r.suggestionsRequiringVerification.length ? (
            <ul className="space-y-2.5">
              {r.suggestionsRequiringVerification.map((s, i) => (
                <li key={i} className="rounded-xl border border-amber-400/15 bg-amber-500/[0.04] p-3.5">
                  <p className="text-[13.5px] text-amber-100">{s.suggestion}</p>
                  <p className="mt-1 text-xs text-amber-200/60">{s.reason}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[13px] text-slate-500">Nothing to verify.</p>
          )}
        </Card>
      </div>

      {r.improvedBullets.length > 0 && (
        <Card>
          <CardHeader icon={PencilLine} title="Improved bullet points" />
          <div className="space-y-3">
            {r.improvedBullets.map((b, i) => (
              <div key={i} className="grid items-center gap-3 md:grid-cols-[1fr_auto_1fr]">
                <p className="rounded-xl border border-white/[0.05] bg-white/[0.015] p-3.5 text-[13px] text-slate-500">{b.original}</p>
                <ArrowRight className="hidden h-4 w-4 text-slate-600 md:block" aria-hidden />
                <p className="rounded-xl border border-emerald-400/15 bg-emerald-500/[0.04] p-3.5 text-[13px] text-slate-200">{b.improved}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader icon={GitCompare} title="Key changes made" />
          <ul className="space-y-2.5">
            {r.keyChanges.map((c, i) => (
              <li key={i} className="rounded-xl border border-white/[0.05] bg-white/[0.02] p-3.5">
                <Badge tone="indigo">{c.section}</Badge>
                <p className="mt-2 text-[13.5px] text-slate-200">{c.change}</p>
                <p className="mt-1 text-xs text-slate-500">Why: {c.reason}</p>
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <CardHeader icon={Lightbulb} tone="amber" title="Further suggestions" />
          <ul className="space-y-2">
            {r.improvementSuggestions.map((s, i) => (
              <li key={i} className="flex gap-2.5 text-[13.5px] leading-relaxed text-slate-300">
                <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-amber-300" /> {s}
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
