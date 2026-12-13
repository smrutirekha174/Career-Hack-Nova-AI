import { useState } from 'react';
import { FileDown, RotateCcw, Copy, ArrowRight, CircleHelp } from 'lucide-react';
import { SectionTitle } from '../ui/Card';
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
  const totalKw = r.matchedKeywords.length + r.missingKeywords.length;
  const coverage = totalKw ? Math.round((r.matchedKeywords.length / totalKw) * 100) : null;

  return (
    <div className="space-y-12 animate-fade-in">
      {/* Match masthead */}
      <section className="surface overflow-hidden" aria-label="Job match">
        <div className="grid gap-8 p-6 sm:p-8 md:grid-cols-[auto_minmax(0,1fr)] md:gap-10">
          <ScoreRing score={r.matchScore} size={150} stroke={10} label="Job match" sublabel={scoreTone(r.matchScore).label} />
          <div className="min-w-0 self-center">
            {target && <p className="eyebrow mb-3">{target}</p>}
            <p className="display text-[22px] leading-snug">{r.matchSummary}</p>
          </div>
        </div>
        <div className="grid gap-px border-t border-slate-200 bg-slate-200 md:grid-cols-2">
          <div className="bg-slate-50 p-6">
            <div className="mb-3 flex items-baseline justify-between">
              <p className="text-[13px] font-medium text-slate-700">Keywords already in your resume</p>
              <span className="tabular text-[12.5px] text-slate-500">
                {r.matchedKeywords.length} of {totalKw}
              </span>
            </div>
            {coverage !== null && (
              <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-valuenow={coverage} aria-valuemin={0} aria-valuemax={100} aria-label="Keyword coverage">
                <div className="h-full rounded-full bg-emerald-600" style={{ width: `${coverage}%` }} />
              </div>
            )}
            {r.matchedKeywords.length ? (
              <ul className="flex flex-wrap gap-1.5">
                {r.matchedKeywords.map((k) => (
                  <li key={k} className="chip-good">
                    {k}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[13px] text-slate-500">None found yet.</p>
            )}
          </div>
          <div className="bg-slate-50 p-6">
            <p className="mb-3 text-[13px] font-medium text-slate-700">Missing or weakly represented</p>
            {r.missingKeywords.length ? (
              <ul className="flex flex-wrap gap-1.5">
                {r.missingKeywords.map((k) => (
                  <li key={k} className="chip-gap">
                    {k}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[13px] text-slate-500">No major gaps.</p>
            )}
            <p className="mt-4 text-[12.5px] leading-relaxed text-slate-500">Add these only where they’re true for you — they were not inserted into the draft.</p>
          </div>
        </div>
      </section>

      {/* Document workspace */}
      <section aria-labelledby="draft-h">
        <SectionTitle id="draft-h">Tailored draft</SectionTitle>
        <div className="surface overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 px-4 py-3">
            <div className="flex rounded-[10px] bg-slate-100 p-1" role="tablist" aria-label="View mode">
              {[
                ['edit', 'Edit draft'],
                ['compare', 'Compare with original'],
              ].map(([v, label]) => (
                <button
                  key={v}
                  role="tab"
                  aria-selected={view === v}
                  onClick={() => setView(v)}
                  className={`rounded-[7px] px-3 py-1.5 text-[12.5px] font-medium transition-colors ${view === v ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgb(18_23_35/0.1)]' : 'text-slate-500 hover:text-slate-800'}`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="ml-auto flex flex-wrap gap-2">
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
            <div className="bg-slate-100/70 px-3 py-6 sm:px-8 sm:py-10">
              <div className="mx-auto max-w-[780px] rounded-[4px] bg-white shadow-[0_1px_3px_rgb(18_23_35/0.08),0_12px_32px_-16px_rgb(18_23_35/0.2)]">
                <textarea
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  maxLength={30000}
                  aria-label="Tailored resume text"
                  spellCheck
                  className="block min-h-[40rem] w-full resize-y rounded-[4px] bg-transparent px-7 py-8 font-mono text-[12.5px] leading-[1.8] text-slate-800 focus:outline-none sm:px-12 sm:py-12"
                />
              </div>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 md:divide-x md:divide-slate-200">
              <div className="min-w-0">
                <p className="eyebrow border-b border-slate-200 px-6 py-3">Original</p>
                <pre className="max-h-[40rem] overflow-auto whitespace-pre-wrap bg-slate-50/60 px-6 py-5 font-mono text-[12px] leading-[1.75] text-slate-500">{originalText || 'The original text is only available in the session where it was uploaded.'}</pre>
              </div>
              <div className="min-w-0 border-t border-slate-200 md:border-t-0">
                <p className="eyebrow border-b border-slate-200 px-6 py-3 !text-brand-600">Tailored</p>
                <pre className="max-h-[40rem] overflow-auto whitespace-pre-wrap px-6 py-5 font-mono text-[12px] leading-[1.75] text-slate-800">{draft}</pre>
              </div>
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 px-5 py-2.5 text-[12px] text-slate-400">
            <span>UPPERCASE lines become headings and “- ” lines become bullets in the PDF.</span>
            <span className="tabular">{draft.length.toLocaleString()} characters</span>
          </div>
        </div>
      </section>

      {/* What changed + what needs verifying */}
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-12">
        <section aria-labelledby="chg-h" className="min-w-0">
          <SectionTitle id="chg-h">What changed, and why</SectionTitle>
          <ol className="divide-y divide-slate-200 border-b border-slate-200">
            {r.keyChanges.map((c, i) => (
              <li key={i} className="grid gap-2 py-4 first:pt-2 sm:grid-cols-[130px_minmax(0,1fr)] sm:gap-6">
                <div>
                  <Badge tone="slate">{c.section}</Badge>
                </div>
                <div>
                  <p className="text-[14px] leading-relaxed text-slate-900">{c.change}</p>
                  <p className="mt-1 text-[13px] leading-relaxed text-slate-500">{c.reason}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <aside aria-labelledby="ver-h" className="min-w-0">
          <SectionTitle id="ver-h">Needs your verification</SectionTitle>
          <div className="rounded-[var(--radius-card)] border border-amber-200/80 bg-amber-50/50 p-5">
            <p className="flex gap-2 text-[12.5px] leading-relaxed text-amber-900">
              <CircleHelp className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              Add these only if they’re true. They were not added to the draft.
            </p>
            {r.suggestionsRequiringVerification.length ? (
              <ul className="mt-4 divide-y divide-amber-200/70">
                {r.suggestionsRequiringVerification.map((s, i) => (
                  <li key={i} className="py-3 first:pt-0 last:pb-0">
                    <p className="text-[13.5px] font-medium text-slate-900">{s.suggestion}</p>
                    <p className="mt-0.5 text-[12.5px] leading-relaxed text-slate-600">{s.reason}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-[13px] text-slate-600">Nothing to verify.</p>
            )}
          </div>
        </aside>
      </div>

      {r.improvedBullets.length > 0 && (
        <section aria-labelledby="ib-h">
          <SectionTitle id="ib-h">Improved bullet points</SectionTitle>
          <div className="surface divide-y divide-slate-100">
            {r.improvedBullets.map((b, i) => (
              <div key={i} className="grid gap-3 p-5 md:grid-cols-[minmax(0,1fr)_28px_minmax(0,1fr)] md:items-center md:gap-5">
                <p className="text-[13.5px] leading-relaxed text-slate-500 line-through decoration-slate-300">{b.original}</p>
                <ArrowRight className="hidden h-5 w-5 text-slate-300 md:block" aria-hidden />
                <p className="text-[14px] leading-relaxed text-slate-900">{b.improved}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {r.improvementSuggestions.length > 0 && (
        <section aria-labelledby="fs-h">
          <SectionTitle id="fs-h">Further suggestions</SectionTitle>
          <ul className="grid gap-x-10 gap-y-3 md:grid-cols-2">
            {r.improvementSuggestions.map((s, i) => (
              <li key={i} className="flex gap-3 text-[13.5px] leading-relaxed text-slate-700">
                <span className="display-num shrink-0 text-[15px] text-brand-500">{i + 1}.</span>
                {s}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
