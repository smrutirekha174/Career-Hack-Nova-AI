import { useState } from 'react';
import { Sparkles, RotateCcw, FileText, ChevronDown, ScanText, ShieldCheck } from 'lucide-react';
import { PageHeader } from '../layouts/AppLayout';
import { Card, CardHeader } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Steps from '../components/ui/Steps';
import { AiWorking, ErrorState, Spinner } from '../components/ui/Feedback';
import FileDropzone from '../components/resume/FileDropzone';
import AnalysisReport from '../components/resume/AnalysisReport';
import { resumeService } from '../services/resumeService';
import { useToast } from '../context/ToastContext';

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
        eyebrow="AI tool"
        title="Resume Analyzer"
        description="Upload your resume and get an honest, AI-powered quality report with concrete, prioritized improvements."
        actions={report && <Button variant="secondary" icon={RotateCcw} onClick={reset}>Analyze another</Button>}
      />
      <Steps steps={['Upload', 'Review text', 'AI report']} current={step} />

      {!report && (
        <div className="grid gap-5 lg:grid-cols-5">
          <Card className="lg:col-span-2 lg:self-start">
            <CardHeader icon={FileText} title="Upload resume" subtitle="Text-based PDF or DOCX" />
            <FileDropzone file={file} onFile={handleFile} onClear={reset} disabled={parsing || analyzing} progress={progress} status={parsed ? 'ready' : undefined} />
            {parsing && <Spinner className="mt-4" label="Extracting text from your resume…" />}
            {parseError && (
              <div className="mt-4">
                <ErrorState error={parseError} title="We couldn't read that file" onRetry={() => handleFile(file)} />
              </div>
            )}
            {parsed && (
              <div className="mt-5 space-y-4 animate-fade-in">
                <div className="grid grid-cols-2 gap-2 text-center">
                  <div className="rounded-lg bg-white/[0.03] py-2.5">
                    <p className="tabular text-lg font-semibold text-slate-100">{parsed.characters.toLocaleString()}</p>
                    <p className="text-[11px] text-slate-500">characters</p>
                  </div>
                  <div className="rounded-lg bg-white/[0.03] py-2.5">
                    <p className="text-lg font-semibold text-slate-100">{parsed.fileType.toUpperCase()}</p>
                    <p className="text-[11px] text-slate-500">format</p>
                  </div>
                </div>
                <Button size="lg" className="w-full" icon={Sparkles} loading={analyzing} onClick={analyze}>
                  {analyzing ? 'Analyzing…' : 'Analyze resume'}
                </Button>
              </div>
            )}
            <p className="mt-5 flex items-center gap-2 border-t border-white/[0.06] pt-4 text-xs text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden /> Your file is read in memory and never stored.
            </p>
          </Card>

          <div className="space-y-5 lg:col-span-3">
            {analyzing && <AiWorking title="Reviewing your resume" steps={['Checking ATS compatibility', 'Evaluating each section', 'Finding weak bullet points', 'Prioritizing recommendations']} />}
            {error && <ErrorState error={error} onRetry={analyze} title="Analysis failed — your resume is still loaded" />}
            <Card>
              <CardHeader icon={ScanText} tone="sky" title="Extracted text preview" subtitle="Exactly what the AI will evaluate" />
              {parsed ? (
                <pre className="max-h-[30rem] overflow-auto whitespace-pre-wrap rounded-xl border border-white/[0.05] bg-ink-950/60 p-4 font-sans text-[13px] leading-relaxed text-slate-300">{parsed.text}</pre>
              ) : (
                <div className="grid h-56 place-items-center rounded-xl border border-dashed border-white/[0.07] text-center">
                  <p className="px-6 text-[13px] text-slate-500">Upload a resume to preview the extracted text here.</p>
                </div>
              )}
            </Card>
          </div>
        </div>
      )}

      {report && (
        <>
          <AnalysisReport result={report.result} />
          <Card className="mt-5 !p-0">
            <button className="flex w-full items-center justify-between px-5 py-4 text-left sm:px-6" onClick={() => setShowText((s) => !s)} aria-expanded={showText}>
              <span className="text-sm font-medium text-slate-200">Resume text that was analyzed</span>
              <ChevronDown className={`h-4 w-4 text-slate-500 transition ${showText ? 'rotate-180' : ''}`} aria-hidden />
            </button>
            {showText && <pre className="mx-5 mb-5 max-h-96 overflow-auto whitespace-pre-wrap rounded-xl bg-ink-950/60 p-4 font-sans text-[13px] text-slate-300 sm:mx-6">{parsed?.text}</pre>}
          </Card>
        </>
      )}
    </>
  );
}
