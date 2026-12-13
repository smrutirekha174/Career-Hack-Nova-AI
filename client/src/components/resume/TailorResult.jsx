import { useState } from 'react';
import { FileDown, RotateCcw, Copy } from 'lucide-react';
import { Card, CardHeader } from '../ui/Card';
import { ScoreRing } from '../ui/Score';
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

  const target = [record.targetRole, record.company].filter(Boolean).join(' at ');

  return (
    <div className="space-y-6">
      {/* Match summary */}
      <Card className="!p-0">
        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-start">
          <ScoreRing score={r.matchScore} size={120} label="Job match" sublabel={scoreTone(r.matchScore).label} />
          <div className="sm:border-l sm:border-white/[0.06] sm:pl-5">
            {target && <p className="mb-1 text-[12.5px] text-zinc-500">{target}</p>}
            <p className="max-w-2xl text-[14px] leading-relaxed text-zinc-300">{r.matchSummary}</p>
            <p className="mt-2 text-[12.5px] text-zinc-500">
              {r.matchedKeywords.length} of {r.matchedKeywords.length + r.missingKeywords.length} job keywords found in your original resume.
            </p>
          </div>
        </div>
      </Card>

      {/* Editor workspace */}
      <Card className="!p-0">
        <div className="flex flex-wrap items-center gap-2 border-b border-white/[0.06] px-4 py-2.5">
          <div className="flex rounded-md border border-white/[0.09] p-0.5" role="tablist" aria-label="View mode">
            {[
              ['edit', 'Edit'],
              ['compare', 'Compare with original'],
            ].map(([v, label]) => (
              <button key={v} role="tab" aria-selected={view === v} onClick={() => setView(v)} className={`rounded px-2.5 py-1 text-[12.5px] transition-colors ${view === v ? 'bg-white/[0.09] text-zinc-100' : 'text-zinc-400 hover:text-zinc-100'}`}>
                {label}
              </button>
            ))}
          </div>
          <span className="hidden text-[12px] text-zinc-600 sm:inline">UPPERCASE lines become headings and “- ” lines become bullets in the PDF.</span>
          <div className="ml-auto flex gap-2">
            {draft !== r.tailoredResume && (
              <Button variant="ghost" size="sm" icon={RotateCcw} onClick={() => setDraft(r.tailoredResume)}>
                Revert
              </Button>
            )}
            <Button variant="secondary" size="sm" icon={Copy} onClick={copy}>
              Copy
            </Button>
            <Button size="sm" icon={FileDown} loading={exporting} onClick={exportPdf}>
              Export PDF
            </Button>
          </div>
        </div>
        {view === 'edit' ? (
          <textarea value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={30000} aria-label="Tailored resume text" spellCheck className="block min-h-[32rem] w-full resize-y bg-ink-950 px-5 py-4 font-mono text-[12.5px] leading-[1.7] text-zinc-200 focus:outline-none" />
        ) : (
          <div className="grid md:grid-cols-2 md:divide-x md:divide-white/[0.06]">
            <div className="min-w-0">
              <p className="border-b border-white/[0.06] px-5 py-2 text-[12px] text-zinc-500">Original</p>
              <pre className="max-h-[32rem] overflow-auto whitespace-pre-wrap px-5 py-4 font-mono text-[12px] leading-relaxed text-zinc-500">{originalText || 'The original text is only available in the session where it was uploaded.'}</pre>
            </div>
            <div className="min-w-0 border-t border-white/[0.06] md:border-t-0">
              <p className="border-b border-white/[0.06] px-5 py-2 text-[12px] text-zinc-500">Tailored</p>
              <pre className="max-h-[32rem] overflow-auto whitespace-pre-wrap px-5 py-4 font-mono text-[12px] leading-relaxed text-zinc-200">{draft}</pre>
            </div>
          </div>
        )}
        <p className="border-t border-white/[0.06] px-5 py-2 text-right text-[12px] tabular text-zinc-600">{draft.length.toLocaleString()} characters</p>
      </Card>

      {/* Keywords + verification */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader title="Keywords" />
          <dl className="space-y-4 text-[13.5px] leading-relaxed">
            <div>
              <dt className="mb-1 text-[12.5px] text-zinc-500">Found in your resume</dt>
              <dd className="text-zinc-200">{r.matchedKeywords.join(', ') || 'None'}</dd>
            </div>
            <div>
              <dt className="mb-1 text-[12.5px] text-zinc-500">Missing or weakly represented</dt>
              <dd className="text-amber-400/90">{r.missingKeywords.join(', ') || 'No major gaps'}</dd>
            </div>
          </dl>
        </Card>
        <Card>
          <CardHeader title="Needs your verification" subtitle="Add these only if they’re true. They were not added to the draft." />
          {r.suggestionsRequiringVerification.length ? (
            <ul className="divide-y divide-white/[0.06] border-t border-white/[0.06]">
              {r.suggestionsRequiringVerification.map((s, i) => (
                <li key={i} className="py-2.5">
                  <p className="text-[13.5px] text-zinc-200">{s.suggestion}</p>
                  <p className="mt-0.5 text-[12.5px] text-zinc-500">{s.reason}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[13px] text-zinc-500">Nothing to verify.</p>
          )}
        </Card>
      </div>

      {/* Changes */}
      <Card className="!p-0">
        <h3 className="px-5 pb-3 pt-4 text-[14px] font-semibold">Changes made</h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-[13px]">
            <thead className="border-y border-white/[0.06] text-[12px] text-zinc-500">
              <tr>
                <th className="w-36 px-5 py-2 font-normal">Section</th>
                <th className="px-2 py-2 font-normal">Change</th>
                <th className="px-5 py-2 font-normal">Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05] align-top">
              {r.keyChanges.map((c, i) => (
                <tr key={i}>
                  <td className="px-5 py-2.5 text-zinc-200">{c.section}</td>
                  <td className="px-2 py-2.5 text-zinc-300">{c.change}</td>
                  <td className="px-5 py-2.5 text-zinc-500">{c.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {r.improvedBullets.length > 0 && (
        <Card className="!p-0">
          <h3 className="px-5 pb-3 pt-4 text-[14px] font-semibold">Improved bullet points</h3>
          <div className="divide-y divide-white/[0.05] border-t border-white/[0.06]">
            {r.improvedBullets.map((b, i) => (
              <div key={i} className="grid gap-2 px-5 py-3 md:grid-cols-2 md:gap-6">
                <p className="text-[13px] text-zinc-500 line-through decoration-zinc-700">{b.original}</p>
                <p className="text-[13.5px] text-zinc-100">{b.improved}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {r.improvementSuggestions.length > 0 && (
        <Card>
          <CardHeader title="Further suggestions" />
          <ul className="list-disc space-y-1 pl-4 text-[13.5px] leading-relaxed text-zinc-300 marker:text-zinc-600">
            {r.improvementSuggestions.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
