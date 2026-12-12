import { useState } from 'react';
import { Wand2, RotateCcw, FileText, Briefcase, ClipboardPaste, Building2, BadgeCheck } from 'lucide-react';
import { PageHeader } from '../layouts/AppLayout';
import { Card, CardHeader } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Steps from '../components/ui/Steps';
import { Input, Textarea } from '../components/ui/Field';
import { AiWorking, ErrorState, Spinner } from '../components/ui/Feedback';
import FileDropzone from '../components/resume/FileDropzone';
import TailorResult from '../components/resume/TailorResult';
import { resumeService } from '../services/resumeService';
import { useToast } from '../context/ToastContext';

const JD_MAX = 10000;

export default function ResumeTailorPage() {
  const toast = useToast();
  const [file, setFile] = useState(null);
  const [parsed, setParsed] = useState(null);
  const [parsing, setParsing] = useState(false);
  const [parseError, setParseError] = useState(null);
  const [form, setForm] = useState({ jobDescription: '', targetRole: '', company: '' });
  const [touched, setTouched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [record, setRecord] = useState(null);

  const handleFile = async (f) => {
    setFile(f);
    setParsed(null);
    setParseError(null);
    setParsing(true);
    try {
      setParsed(await resumeService.parse(f));
    } catch (err) {
      setParseError(err);
    } finally {
      setParsing(false);
    }
  };

  const jdError = form.jobDescription.trim().length < 50 ? 'Paste the full job description (at least 50 characters)' : null;

  const submit = async (e) => {
    e.preventDefault();
    setTouched(true);
    if (!parsed || jdError) return;
    setError(null);
    setLoading(true);
    try {
      const rec = await resumeService.tailor({
        resumeText: parsed.text,
        jobDescription: form.jobDescription.trim(),
        targetRole: form.targetRole.trim(),
        company: form.company.trim(),
        fileName: parsed.fileName,
      });
      setRecord(rec);
      toast.success('Tailored resume ready');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err);
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="AI tool"
        title="Resume Tailor"
        description="Optimize your resume for a specific job — without inventing anything. Missing requirements are flagged for you to verify."
        actions={record && <Button variant="secondary" icon={RotateCcw} onClick={() => setRecord(null)}>Tailor again</Button>}
      />
      <Steps steps={['Your resume', 'Target job', 'Tailored draft']} current={record ? 2 : parsed ? 1 : 0} />

      {record ? (
        <TailorResult record={record} originalText={parsed?.text} />
      ) : (
        <form onSubmit={submit} className="grid gap-5 lg:grid-cols-5" noValidate>
          <Card className="lg:col-span-2 lg:self-start">
            <CardHeader icon={FileText} title="Your resume" subtitle="PDF or DOCX, up to 5 MB" />
            <FileDropzone
              file={file}
              onFile={handleFile}
              onClear={() => {
                setFile(null);
                setParsed(null);
                setParseError(null);
              }}
              disabled={parsing || loading}
              status={parsed ? 'ready' : undefined}
            />
            {parsing && <Spinner className="mt-4" label="Reading your resume…" />}
            {parseError && (
              <div className="mt-4">
                <ErrorState error={parseError} title="We couldn't read that file" onRetry={() => handleFile(file)} />
              </div>
            )}
            {touched && !parsed && !parsing && !parseError && <p className="mt-3 text-sm text-rose-300">Upload your resume first.</p>}
            {parsed && (
              <details className="mt-4 rounded-xl border border-white/[0.05] bg-white/[0.02] p-3">
                <summary className="cursor-pointer text-[13px] text-slate-300">Preview extracted text ({parsed.characters.toLocaleString()} chars)</summary>
                <pre className="mt-3 max-h-72 overflow-auto whitespace-pre-wrap font-sans text-[13px] text-slate-400">{parsed.text}</pre>
              </details>
            )}
            <div className="mt-5 flex gap-3 rounded-xl border border-emerald-400/15 bg-emerald-500/[0.04] p-3.5">
              <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" aria-hidden />
              <p className="text-xs leading-relaxed text-slate-400">
                <span className="font-medium text-emerald-200">Truthful by design.</span> The AI may reword and reorder, but never adds experience, skills, dates or employers you don’t have.
              </p>
            </div>
          </Card>

          <Card className="lg:col-span-3">
            <CardHeader icon={Briefcase} tone="sky" title="Target job" subtitle="The more complete the description, the better the match" />
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="Target role" icon={Briefcase} placeholder="e.g. Frontend Developer" maxLength={100} value={form.targetRole} onChange={(e) => setForm({ ...form, targetRole: e.target.value })} hint="Optional" />
                <Input label="Company" icon={Building2} placeholder="e.g. Infosys" maxLength={100} value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} hint="Optional" />
              </div>
              <Textarea
                label="Job description"
                required
                rows={14}
                maxLength={JD_MAX}
                value={form.jobDescription}
                error={touched ? jdError : null}
                onChange={(e) => setForm({ ...form, jobDescription: e.target.value })}
                placeholder="Paste the complete job description: responsibilities, requirements, nice-to-haves…"
              />
              <p className="flex items-center gap-2 text-xs text-slate-500">
                <ClipboardPaste className="h-3.5 w-3.5" aria-hidden /> Tip: include the requirements section for the most accurate keyword analysis.
              </p>
            </div>
          </Card>

          <div className="space-y-4 lg:col-span-5">
            {error && <ErrorState error={error} onRetry={submit} title="Tailoring failed — your inputs are preserved" />}
            {loading ? (
              <AiWorking title="Tailoring your resume" steps={['Extracting key requirements from the job', 'Comparing them against your experience', 'Rewriting content using only your facts', 'Flagging gaps for your verification']} />
            ) : (
              <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-end">
                <p className="text-xs text-slate-500 sm:mr-auto">Results are saved to your history automatically.</p>
                <Button type="submit" size="lg" icon={Wand2} className="w-full sm:w-auto" disabled={parsing}>
                  Generate tailored resume
                </Button>
              </div>
            )}
          </div>
        </form>
      )}
    </>
  );
}
