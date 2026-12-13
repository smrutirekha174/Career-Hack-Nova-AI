import { useState } from 'react';
import { RotateCcw, ChevronDown } from 'lucide-react';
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
        title="Resume Analyzer"
        description="Upload a resume to get a scored review with prioritized, specific improvements."
        actions={report && <Button variant="secondary" icon={RotateCcw} onClick={reset}>Analyze another</Button>}
      />
      <Steps steps={['Upload', 'Review text', 'AI report']} current={step} />

      {!report && (
        <div className="grid gap-6 lg:grid-cols-5">
          <Card className="lg:col-span-2 lg:self-start">
            <CardHeader title="Resume file" subtitle="Text-based PDF or DOCX" />
            <FileDropzone file={file} onFile={handleFile} onClear={reset} disabled={parsing || analyzing} progress={progress} status={parsed ? 'ready' : undefined} />
            {parsing && <Spinner className="mt-4" label="Extracting text from your resume…" />}
            {parseError && (
              <div className="mt-4">
                <ErrorState error={parseError} title="We couldn't read that file" onRetry={() => handleFile(file)} />
              </div>
            )}
            {parsed && (
              <div className="mt-5 space-y-4 animate-fade-in">
                <p className="text-[13px] text-zinc-500">
                  {parsed.characters.toLocaleString()} characters extracted from {parsed.fileType.toUpperCase()}. Check the preview, then run the analysis.
                </p>
                <Button size="lg" className="w-full" loading={analyzing} onClick={analyze}>
                  {analyzing ? 'Analyzing…' : 'Analyze resume'}
                </Button>
              </div>
            )}
          </Card>

          <div className="min-w-0 space-y-4 lg:col-span-3">
            {analyzing && <AiWorking title="Reviewing your resume" steps={['ATS check', 'Section scores', 'Bullet rewrites', 'Recommendations']} />}
            {error && <ErrorState error={error} onRetry={analyze} title="Analysis failed — your resume is still loaded" />}
            <Card>
              <CardHeader title="Extracted text" subtitle="Exactly what will be analyzed" />
              {parsed ? (
                <pre className="max-h-[30rem] overflow-auto whitespace-pre-wrap rounded-md border border-white/[0.06] bg-ink-950 p-4 font-mono text-[12px] leading-relaxed text-zinc-300">{parsed.text}</pre>
              ) : (
                <p className="text-[13px] text-zinc-500">Upload a resume to see the extracted text here.</p>
              )}
            </Card>
          </div>
        </div>
      )}

      {report && (
        <>
          <AnalysisReport result={report.result} />
          <Card className="mt-6 !p-0">
            <button className="flex w-full items-center justify-between px-5 py-3.5 text-left" onClick={() => setShowText((s) => !s)} aria-expanded={showText}>
              <span className="text-[13.5px] font-medium text-zinc-200">Resume text that was analyzed</span>
              <ChevronDown className={`h-4 w-4 text-zinc-500 transition ${showText ? 'rotate-180' : ''}`} aria-hidden />
            </button>
            {showText && <pre className="mx-5 mb-5 max-h-96 overflow-auto whitespace-pre-wrap rounded-md border border-white/[0.06] bg-ink-950 p-4 font-mono text-[12px] text-zinc-300">{parsed?.text}</pre>}
          </Card>
        </>
      )}
    </>
  );
}
