import { useState } from 'react';
import { RotateCcw, Briefcase, Building2 } from 'lucide-react';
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
        title="Resume Tailor"
        description="Adapt your resume to a job description. Wording and order change; facts don’t. Missing requirements are listed for you to verify."
        actions={record && <Button variant="secondary" icon={RotateCcw} onClick={() => setRecord(null)}>Tailor again</Button>}
      />
      <Steps steps={['Your resume', 'Target job', 'Tailored draft']} current={record ? 2 : parsed ? 1 : 0} />

      {record ? (
        <TailorResult record={record} originalText={parsed?.text} />
      ) : (
        <form onSubmit={submit} className="grid gap-6 lg:grid-cols-5" noValidate>
          <Card className="lg:col-span-2 lg:self-start">
            <CardHeader title="Resume" subtitle="PDF or DOCX, up to 5 MB" />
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
            {touched && !parsed && !parsing && !parseError && <p className="mt-3 text-[13px] text-red-400">Upload your resume first.</p>}
            {parsed && (
              <details className="mt-4 rounded-md border border-white/[0.07] px-3 py-2">
                <summary className="cursor-pointer text-[13px] text-zinc-300">Preview extracted text ({parsed.characters.toLocaleString()} chars)</summary>
                <pre className="mt-2 max-h-72 overflow-auto whitespace-pre-wrap font-mono text-[12px] text-zinc-400">{parsed.text}</pre>
              </details>
            )}
            <p className="mt-4 border-t border-white/[0.06] pt-3 text-[12.5px] leading-relaxed text-zinc-500">
              The draft may reword and reorder your content, but never adds experience, skills, dates or employers.
            </p>
          </Card>

          <Card className="lg:col-span-3">
            <CardHeader title="Target job" subtitle="Include the requirements section for the most accurate comparison" />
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
            </div>
          </Card>

          <div className="space-y-4 lg:col-span-5">
            {error && <ErrorState error={error} onRetry={submit} title="Tailoring failed — your inputs are preserved" />}
            {loading ? (
              <AiWorking title="Tailoring your resume" steps={['Reading requirements', 'Comparing with your resume', 'Rewriting with your facts', 'Listing gaps']} />
            ) : (
              <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-end">
                <p className="text-xs text-zinc-500 sm:mr-auto">Results are saved to your history automatically.</p>
                <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={parsing}>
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
