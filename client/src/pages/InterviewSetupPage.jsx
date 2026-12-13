import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, Users, Code2, Brain, Shuffle, ArrowRight } from 'lucide-react';
import { PageHeader } from '../layouts/AppLayout';
import Button from '../components/ui/Button';
import { Input, Textarea, Segmented } from '../components/ui/Field';
import { AiWorking, ErrorState } from '../components/ui/Feedback';
import { interviewService } from '../services/interviewService';
import { useToast } from '../context/ToastContext';
import { LABELS } from '../utils/format';
import { InterviewArt, NavyOrbit } from '../components/art/Art';
import { TIPS, TipCard } from '../components/cards/TipCards';

const TYPES = [
  { value: 'hr', label: 'HR', icon: Users, description: 'Motivation, fit, career goals' },
  { value: 'technical', label: 'Technical', icon: Code2, description: 'Concepts & problem solving' },
  { value: 'behavioral', label: 'Behavioral', icon: Brain, description: 'STAR-style past situations' },
  { value: 'mixed', label: 'Mixed', icon: Shuffle, description: 'A realistic blend of all three' },
];
const LEVELS = [
  { value: 'fresher', label: 'Fresher', description: '0 years' },
  { value: 'junior', label: 'Junior', description: '0–2 years' },
  { value: 'intermediate', label: 'Intermediate', description: '2–5 years' },
  { value: 'experienced', label: 'Experienced', description: '5+ years' },
];
const DIFFS = [
  { value: 'easy', label: 'Easy', description: 'Fundamentals' },
  { value: 'medium', label: 'Medium', description: 'Applied scenarios' },
  { value: 'hard', label: 'Hard', description: 'Depth & trade-offs' },
];
const COUNTS = ['3', '4', '5', '6', '7', '8', '10'];

export default function InterviewSetupPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [form, setForm] = useState({ role: '', jobDescription: '', experienceLevel: 'fresher', interviewType: 'mixed', difficulty: 'medium', questionCount: '5' });
  const [touched, setTouched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v?.target ? v.target.value : v }));

  const roleError = form.role.trim().length < 2 ? 'Enter the job role you are preparing for' : null;

  const start = async (e) => {
    e?.preventDefault();
    setTouched(true);
    if (roleError) return;
    setLoading(true);
    setError(null);
    try {
      const session = await interviewService.create({ ...form, role: form.role.trim(), jobDescription: form.jobDescription.trim(), questionCount: Number(form.questionCount) });
      toast.success(`${session.questions.length} questions ready. Good luck!`);
      navigate(`/interview/${session.id}`);
    } catch (err) {
      setError(err);
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const brief = [
    ['Role', form.role.trim() || 'Not set yet'],
    ['Format', `${LABELS[form.interviewType]} interview`],
    ['Level', LABELS[form.experienceLevel]],
    ['Difficulty', LABELS[form.difficulty]],
    ['Length', `${form.questionCount} questions`],
    ['Job description', form.jobDescription.trim() ? 'Included' : 'Not included'],
  ];

  return (
    <>
      <PageHeader eyebrow="Tool 03" title="Mock Interview" description="Configure a realistic interview. Questions arrive one at a time, and every answer gets specific, scored feedback." art={<InterviewArt />} />
      <form onSubmit={start} noValidate className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-12">
        <div className="min-w-0 divide-y divide-slate-200 border-y border-slate-200">
          <Block n="01" title="The role" text="Questions are written for this position and seniority.">
            <div className="space-y-5">
              <Input label="Job role" icon={Briefcase} required placeholder="e.g. Data Analyst, Java Backend Developer, HR Executive" maxLength={100} value={form.role} onChange={set('role')} error={touched ? roleError : null} />
              <Textarea label="Job description" hint="Optional, but makes the questions far more relevant." rows={5} maxLength={10000} value={form.jobDescription} onChange={set('jobDescription')} placeholder="Paste the job description here…" />
            </div>
          </Block>
          <Block n="02" title="Interview format" text="Pick the kind of conversation you want to rehearse.">
            <Segmented label="Interview type" name="type" options={TYPES} value={form.interviewType} onChange={set('interviewType')} columns="sm:grid-cols-2" />
          </Block>
          <Block n="03" title="Level and pace" text="Calibrate the depth of the questions and how many you’ll answer.">
            <div className="space-y-6">
              <Segmented label="Experience level" name="level" options={LEVELS} value={form.experienceLevel} onChange={set('experienceLevel')} />
              <Segmented label="Difficulty" name="difficulty" options={DIFFS} value={form.difficulty} onChange={set('difficulty')} columns="grid-cols-3 sm:grid-cols-3" />
              <fieldset>
                <legend className="mb-2 text-[13px] font-medium text-slate-800">Number of questions</legend>
                <div role="radiogroup" className="flex flex-wrap gap-2">
                  {COUNTS.map((c) => {
                    const active = c === form.questionCount;
                    return (
                      <label key={c} className={`grid h-10 w-12 cursor-pointer place-items-center rounded-[10px] border text-[14px] font-medium tabular transition-colors focus-within:ring-4 focus-within:ring-brand-500/15 ${active ? 'border-navy-900 bg-navy-900 text-white' : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'}`}>
                        <input type="radio" name="count" className="sr-only" value={c} checked={active} onChange={() => set('questionCount')(c)} />
                        {c}
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            </div>
          </Block>
        </div>

        <aside className="min-w-0">
          <div className="space-y-4 lg:sticky lg:top-24">
            <div className="surface-ink relative isolate overflow-hidden">
              <NavyOrbit className="pointer-events-none absolute -right-28 -top-32 -z-10 h-[380px] w-[380px]" />
              <div className="border-b border-white/[0.08] px-6 pb-5 pt-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-navy-400">Interview brief</p>
                <p className={`display mt-3 text-[24px] leading-tight ${form.role.trim() ? '!text-white' : '!text-navy-500'}`}>{form.role.trim() || 'Your target role'}</p>
              </div>
              <dl className="divide-y divide-white/[0.06] px-6 text-[13px]">
                {brief.slice(1).map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between gap-3 py-3">
                    <dt className="text-navy-400">{k}</dt>
                    <dd className="truncate font-medium text-white">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="px-6 pb-6 pt-3">
                {!loading && (
                  <Button type="submit" size="lg" className="w-full" iconRight={ArrowRight}>
                    Start interview
                  </Button>
                )}
                <p className="mt-3 text-[12px] leading-relaxed text-navy-400">Skip questions or end early at any time. The final report is written when you finish.</p>
              </div>
            </div>
            {loading && <AiWorking title="Preparing your interview" steps={['Reading the role', 'Setting difficulty', 'Writing questions']} />}
            {error && <ErrorState error={error} onRetry={start} title="Could not generate questions — your settings are kept" />}
            <div className="max-lg:hidden">
              <TipCard tip={TIPS[0]} compact link={false} />
            </div>
          </div>
        </aside>
      </form>
    </>
  );
}

function Block({ n, title, text, children }) {
  return (
    <section className="grid gap-5 py-8 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-10">
      <div>
        <p className="display-num text-[15px] text-brand-500">{n}</p>
        <h2 className="display mt-1.5 text-[21px] leading-tight">{title}</h2>
        <p className="mt-1.5 text-[13px] leading-relaxed text-slate-500">{text}</p>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}
