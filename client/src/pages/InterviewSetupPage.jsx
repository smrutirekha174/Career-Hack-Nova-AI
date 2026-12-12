import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, Briefcase, Users, Code2, Brain, Shuffle, Gauge, ListOrdered, MessagesSquare, CheckCircle2 } from 'lucide-react';
import { PageHeader } from '../layouts/AppLayout';
import { Card, CardHeader } from '../components/ui/Card';
import Button from '../components/ui/Button';
import { Input, Textarea, Segmented, Select } from '../components/ui/Field';
import { AiWorking, ErrorState } from '../components/ui/Feedback';
import { interviewService } from '../services/interviewService';
import { useToast } from '../context/ToastContext';
import { LABELS } from '../utils/format';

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
const COUNTS = [3, 4, 5, 6, 7, 8, 10].map((n) => ({ value: String(n), label: `${n} questions` }));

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

  return (
    <>
      <PageHeader eyebrow="AI tool" title="Mock Interview" description="Configure a realistic interview. The AI interviewer asks one question at a time and coaches you on every answer." />
      <form onSubmit={start} noValidate className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Card>
            <CardHeader icon={Briefcase} title="The role" subtitle="Questions are generated specifically for this position" />
            <div className="space-y-4">
              <Input label="Job role" icon={Briefcase} required placeholder="e.g. Data Analyst, Java Backend Developer, HR Executive" maxLength={100} value={form.role} onChange={set('role')} error={touched ? roleError : null} />
              <Textarea label="Job description" hint="Optional, but makes the questions far more relevant." rows={5} maxLength={10000} value={form.jobDescription} onChange={set('jobDescription')} placeholder="Paste the job description here…" />
            </div>
          </Card>
          <Card>
            <CardHeader icon={Gauge} tone="sky" title="Interview format" />
            <div className="space-y-5">
              <Segmented label="Interview type" name="type" options={TYPES} value={form.interviewType} onChange={set('interviewType')} />
              <Segmented label="Experience level" name="level" options={LEVELS} value={form.experienceLevel} onChange={set('experienceLevel')} />
              <div className="grid gap-5 md:grid-cols-[1fr_200px]">
                <Segmented label="Difficulty" name="difficulty" options={DIFFS} value={form.difficulty} onChange={set('difficulty')} columns="grid-cols-3 sm:grid-cols-3" />
                <Select label="Length" options={COUNTS} value={form.questionCount} onChange={set('questionCount')} />
              </div>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-1">
          <div className="space-y-4 lg:sticky lg:top-20">
            <Card className="relative overflow-hidden">
              <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-brand-500/20 blur-3xl" />
              <p className="eyebrow mb-4">Session summary</p>
              <dl className="relative space-y-3 text-[13.5px]">
                {[
                  [Briefcase, 'Role', form.role.trim() || '—'],
                  [MessagesSquare, 'Type', LABELS[form.interviewType]],
                  [Users, 'Level', LABELS[form.experienceLevel]],
                  [Gauge, 'Difficulty', LABELS[form.difficulty]],
                  [ListOrdered, 'Questions', form.questionCount],
                ].map(([Icon, k, v]) => (
                  <div key={k} className="flex items-center justify-between gap-3">
                    <dt className="flex items-center gap-2 text-slate-500">
                      <Icon className="h-3.5 w-3.5" aria-hidden /> {k}
                    </dt>
                    <dd className="truncate font-medium text-slate-200">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="relative mt-6">
                {loading ? null : (
                  <Button type="submit" size="lg" icon={Play} className="w-full">
                    Start interview
                  </Button>
                )}
              </div>
              <ul className="relative mt-5 space-y-1.5 border-t border-white/[0.06] pt-4 text-xs text-slate-500">
                {['One question at a time', 'Feedback after every answer', 'Final readiness report'].map((t) => (
                  <li key={t} className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400/70" aria-hidden /> {t}
                  </li>
                ))}
              </ul>
            </Card>
            {loading && <AiWorking title="Preparing your interview" steps={['Reading the role', 'Calibrating difficulty', 'Writing tailored questions']} />}
            {error && <ErrorState error={error} onRetry={start} title="Could not generate questions — your settings are kept" />}
          </div>
        </div>
      </form>
    </>
  );
}
