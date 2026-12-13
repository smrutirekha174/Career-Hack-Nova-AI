import { useState } from 'react';
import { RotateCcw, Briefcase, Building2, ShieldCheck, ArrowRight } from 'lucide-react';
import { PageHeader } from '../layouts/AppLayout';
import Button from '../components/ui/Button';
import { Input, Textarea } from '../components/ui/Field';
import { AiWorking, ErrorState, Spinner } from '../components/ui/Feedback';
import FileDropzone from '../components/resume/FileDropzone';
import TailorResult from '../components/resume/TailorResult';
import { TailorArt } from '../components/art/Art';
import { TIPS, TipCard } from '../components/cards/TipCards';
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
        eyebrow="Tool 02"
        title="Resume Tailor"
        description="Adapt your resume to one job description. Wording and order change; facts don’t. Anything you don’t yet show is listed for you to verify."
        art={!record && <TailorArt />}
        actions={
          record && (
            <Button variant="secondary" icon={RotateCcw} onClick={() => setRecord(null)}>
              Tailor again
            </Button>
          )
        }
      />

      {record ? (
        <TailorResult record={record} originalText={parsed?.text} />
      ) : (
        <form onSubmit={submit} className="grid gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-10" noValidate>
          <section className="min-w-0 space-y-4" aria-labelledby="res-h">
            <h2 id="res-h" className="flex items-center gap-2.5 text-[14px] font-semibold text-slate-900">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-navy-900 text-[11.5px] text-white">1</span> Your resume
            </h2>
            <FileDropzone
              compact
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
            {parsing && <Spinner label="Reading your resume…" />}
            {parseError && <ErrorState error={parseError} title="We couldn't read that file" onRetry={() => handleFile(file)} />}
            {touched && !parsed && !parsing && !parseError && <p className="text-[13px] text-red-700">Upload your resume first.</p>}
            {parsed && (
              <details className="group surface overflow-hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-[13px] text-slate-700 hover:bg-slate-50">
                  Preview extracted text <span className="tabular text-slate-400">{parsed.characters.toLocaleString()} chars</span>
                </summary>
                <pre className="max-h-72 overflow-auto whitespace-pre-wrap border-t border-slate-200 bg-slate-50/60 px-4 py-3 font-mono text-[12px] leading-relaxed text-slate-600">{parsed.text}</pre>
              </details>
            )}
            <div className="flex gap-3 rounded-[12px] border border-slate-200 bg-slate-50 p-4">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden />
              <p className="text-[12.5px] leading-relaxed text-slate-600">
                <span className="font-medium text-slate-900">Nothing is invented.</span> The draft may reword and reorder your content, but never adds experience, skills, dates or employers.
              </p>
            </div>
            <div className="max-lg:hidden">
              <TipCard tip={TIPS[2]} compact link={false} />
            </div>
          </section>

          <section className="min-w-0 space-y-4" aria-labelledby="job-h">
            <h2 id="job-h" className="flex items-center gap-2.5 text-[14px] font-semibold text-slate-900">
              <span className={`grid h-6 w-6 place-items-center rounded-full text-[11.5px] ${parsed ? 'bg-navy-900 text-white' : 'bg-white text-slate-500 ring-1 ring-inset ring-slate-300'}`}>2</span> Target job
            </h2>
            <div className="surface overflow-hidden">
              <div className="grid gap-4 border-b border-slate-200 p-5 sm:grid-cols-2">
                <Input label="Target role" icon={Briefcase} placeholder="e.g. Frontend Developer" maxLength={100} value={form.targetRole} onChange={(e) => setForm({ ...form, targetRole: e.target.value })} hint="Optional" />
                <Input label="Company" icon={Building2} placeholder="e.g. Infosys" maxLength={100} value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} hint="Optional" />
              </div>
              <div className="p-5">
                <Textarea
                  label="Job description"
                  required
                  rows={13}
                  maxLength={JD_MAX}
                  value={form.jobDescription}
                  error={touched ? jdError : null}
                  onChange={(e) => setForm({ ...form, jobDescription: e.target.value })}
                  placeholder="Paste the complete job description: responsibilities, requirements, nice-to-haves…"
                  hint="Include the requirements section for the most accurate comparison."
                />
              </div>
              <div className="flex flex-col gap-3 border-t border-slate-200 bg-slate-50/70 px-5 py-4 sm:flex-row sm:items-center">
                <p className="text-[12.5px] text-slate-500 sm:mr-auto">Saved to your history automatically.</p>
                {!loading && (
                  <Button type="submit" size="lg" iconRight={ArrowRight} className="max-sm:w-full" disabled={parsing}>
                    Generate tailored resume
                  </Button>
                )}
              </div>
            </div>
            {loading && <AiWorking title="Tailoring your resume" steps={['Reading requirements', 'Comparing with your resume', 'Rewriting with your facts', 'Listing gaps']} />}
            {error && <ErrorState error={error} onRetry={submit} title="Tailoring failed — your inputs are preserved" />}
          </section>
        </form>
      )}
    </>
  );
}
