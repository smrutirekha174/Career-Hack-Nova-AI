import { useState } from 'react';
import { RotateCcw, ChevronDown, ShieldCheck, LayoutList, Sparkles, Briefcase, GraduationCap, Type, PenLine, ListChecks, ArrowRight } from 'lucide-react';
import { PageHeader } from '../layouts/AppLayout';
import Button from '../components/ui/Button';
import Steps from '../components/ui/Steps';
import { AiWorking, ErrorState } from '../components/ui/Feedback';
import FileDropzone from '../components/resume/FileDropzone';
import AnalysisReport from '../components/resume/AnalysisReport';
import { AnalyzerArt } from '../components/art/Art';
import { resumeService } from '../services/resumeService';
import { useToast } from '../context/ToastContext';

const COVERS = [
  [ShieldCheck, 'ATS compatibility', 'Headings, layout and contact details that applicant-tracking systems can parse.'],
  [LayoutList, 'Structure', 'Section order and what a recruiter sees in the first few seconds.'],
  [Sparkles, 'Skills', 'Technical and soft skills you evidence, and common ones that are missing.'],
  [Briefcase, 'Experience', 'Whether bullets show outcomes, scope and ownership — not just tasks.'],
  [GraduationCap, 'Education', 'Placement, relevance and what to keep or cut.'],
  [Type, 'Formatting', 'Consistency of dates, tense, length and readability.'],
];

const COVER_TONE = ['bg-brand-50 text-brand-600 ring-brand-100', 'bg-orange-50 text-orange-600 ring-orange-100', 'bg-emerald-50 text-emerald-700 ring-emerald-100'];

function WhatYouGet() {
  return (
    <aside className="surface-tint p-6 sm:p-7">
      <p className="eyebrow">What the report covers</p>
      <h2 className="display mt-3 text-[24px] leading-tight">Six scored sections, one prioritized plan.</h2>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {COVERS.map(([Icon, title, text], i) => (
          <li key={title} className="flex gap-3 rounded-[12px] border border-slate-200 bg-white p-4 shadow-[var(--shadow-surface)]">
            <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-[10px] ring-1 ring-inset ${COVER_TONE[i % 3]}`}>
              <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden />
            </span>
            <div>
              <p className="text-[13.5px] font-medium text-slate-900">{title}</p>
              <p className="mt-0.5 text-[12.5px] leading-relaxed text-slate-500">{text}</p>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 border-t border-slate-200 pt-5 text-[12.5px] text-slate-600">
        <span className="flex items-center gap-1.5">
          <PenLine className="h-3.5 w-3.5 text-slate-400" aria-hidden /> Weak bullets rewritten
        </span>
        <span className="flex items-center gap-1.5">
          <ListChecks className="h-3.5 w-3.5 text-slate-400" aria-hidden /> Fixes ordered by impact
        </span>
      </div>
    </aside>
  );
}

export default function ResumeAnalyzerPage() {
  const toast = useToast();
  const [file, setFile] = useState(null);
  const [parsed, setParsed] = useState(null);
  const [parsing, setParsing] = useState(false);
  const [progress, setProgress] = useState(null);
  const [parseError, setParseError] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState(null);
  const [report, setReport] = useState(null);
  const [showText, setShowText] = useState(false);

  const handleFile = async (f) => {
    setFile(f);
    setParsed(null);
    setReport(null);
    setError(null);
    setParseError(null);
    setParsing(true);
    try {
      const data = await resumeService.parse(f, (e) => e.total && setProgress(Math.round((e.loaded / e.total) * 100)));
      setParsed(data);
      if (data.truncated) toast.info('Your resume is very long. Only the first 20,000 characters will be analyzed.');
    } catch (err) {
      setParseError(err);
    } finally {
      setParsing(false);
      setProgress(null);
    }
  };

  const reset = () => {
    setFile(null);
    setParsed(null);
    setReport(null);
    setError(null);
    setParseError(null);
  };

  const analyze = async () => {
    setError(null);
    setAnalyzing(true);
    try {
      const rec = await resumeService.analyze(parsed.text, parsed.fileName);
      setReport(rec);
      toast.success('Analysis complete and saved to your history');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err);
      toast.error(err.message);
    } finally {
      setAnalyzing(false);
    }
  };

  const step = report ? 2 : parsed ? 1 : 0;

  return (
    <>
      <PageHeader
        eyebrow="Tool 01"
        title="Resume Analyzer"
        description="Upload a resume to get a scored review with prioritized, line-specific improvements."
        art={!report && <AnalyzerArt />}
        actions={
          report && (
            <Button variant="secondary" icon={RotateCcw} onClick={reset}>
              Analyze another
            </Button>
          )
        }
      />
      <Steps steps={['Upload', 'Check the text', 'Read the report']} current={step} />

      {!report && (
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-10">
          <div className="min-w-0 space-y-5">
            <FileDropzone file={file} onFile={handleFile} onClear={reset} disabled={parsing || analyzing} progress={progress} status={parsed ? 'ready' : undefined} />
            {parseError && <ErrorState error={parseError} title="We couldn't read that file" onRetry={() => handleFile(file)} />}
            {parsed && (
              <div className="space-y-4 animate-slide-up">
                <dl className="grid grid-cols-3 divide-x divide-slate-200 rounded-[12px] border border-slate-200 bg-white text-center">
                  {[
                    ['Characters', parsed.characters.toLocaleString()],
                    ['Words', parsed.text.trim().split(/\s+/).filter(Boolean).length.toLocaleString()],
                    ['Format', parsed.fileType.toUpperCase()],
                  ].map(([k, v]) => (
                    <div key={k} className="px-3 py-3.5">
                      <dt className="text-[11.5px] text-slate-500">{k}</dt>
                      <dd className="display-num mt-1 text-[20px] leading-none text-slate-900">{v}</dd>
                    </div>
                  ))}
                </dl>
                {analyzing ? (
                  <AiWorking title="Reviewing your resume" steps={['ATS check', 'Section scores', 'Bullet rewrites', 'Recommendations']} />
                ) : (
                  <Button size="lg" className="w-full" iconRight={ArrowRight} onClick={analyze}>
                    Analyze resume
                  </Button>
                )}
                {error && <ErrorState error={error} onRetry={analyze} title="Analysis failed — your resume is still loaded" />}
                <p className="text-[12.5px] leading-relaxed text-slate-500">Check the extracted text first: the analysis uses exactly what you see. The report is saved to your history.</p>
              </div>
            )}
          </div>

          <div className="min-w-0">
            {parsed ? (
              <section className="surface flex h-full max-h-[620px] flex-col overflow-hidden animate-fade-in" aria-labelledby="xt-h">
                <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
                  <h2 id="xt-h" className="text-[14px] font-semibold text-slate-900">
                    Extracted text
                  </h2>
                  <span className="text-[12px] text-slate-500">Exactly what will be analyzed</span>
                </div>
                <pre className="flex-1 overflow-auto whitespace-pre-wrap bg-slate-50/60 px-6 py-5 font-mono text-[12px] leading-[1.75] text-slate-700">{parsed.text}</pre>
              </section>
            ) : (
              <WhatYouGet />
            )}
          </div>
        </div>
      )}

      {report && (
        <>
          <AnalysisReport result={report.result} fileName={parsed?.fileName} />
          <div className="surface mt-10 overflow-hidden">
            <button className="flex w-full items-center justify-between px-6 py-4 text-left hover:bg-slate-50" onClick={() => setShowText((s) => !s)} aria-expanded={showText}>
              <span className="text-[14px] font-medium text-slate-800">Resume text that was analyzed</span>
              <ChevronDown className={`h-4 w-4 text-slate-500 transition ${showText ? 'rotate-180' : ''}`} aria-hidden />
            </button>
            {showText && <pre className="max-h-96 overflow-auto whitespace-pre-wrap border-t border-slate-200 bg-slate-50/60 px-6 py-5 font-mono text-[12px] leading-relaxed text-slate-700">{parsed?.text}</pre>}
          </div>
        </>
      )}
    </>
  );
}
