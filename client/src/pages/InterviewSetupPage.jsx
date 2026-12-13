import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, Users, Code2, Brain, Shuffle, Gauge, ListOrdered, MessagesSquare } from 'lucide-react';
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
      <PageHeader title="Mock Interview" description="Set up the interview. Questions are asked one at a time, and each answer gets specific feedback." />
      <form onSubmit={start} noValidate className="grid gap-6 lg:grid-cols-3">
        <div className="min-w-0 space-y-6 lg:col-span-2">
          <Card>
            <CardHeader title="Role" subtitle="Questions are written for this position" />
            <div className="space-y-4">
              <Input label="Job role" icon={Briefcase} required placeholder="e.g. Data Analyst, Java Backend Developer, HR Executive" maxLength={100} value={form.role} onChange={set('role')} error={touched ? roleError : null} />
              <Textarea label="Job description" hint="Optional, but makes the questions far more relevant." rows={5} maxLength={10000} value={form.jobDescription} onChange={set('jobDescription')} placeholder="Paste the job description here…" />
            </div>
          </Card>
          <Card>
            <CardHeader title="Format" />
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
            <Card>
              <h3 className="mb-3 text-[14px] font-semibold">Summary</h3>
              <dl className="divide-y divide-white/[0.06] border-y border-white/[0.06] text-[13px]">
                {[
                  [Briefcase, 'Role', form.role.trim() || '—'],
                  [MessagesSquare, 'Type', LABELS[form.interviewType]],
                  [Users, 'Level', LABELS[form.experienceLevel]],
                  [Gauge, 'Difficulty', LABELS[form.difficulty]],
                  [ListOrdered, 'Questions', form.questionCount],
                ].map(([, k, v]) => (
                  <div key={k} className="flex items-center justify-between gap-3 py-2">
                    <dt className="text-zinc-500">{k}</dt>
                    <dd className="truncate font-medium text-zinc-200">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-4">
                {loading ? null : (
                  <Button type="submit" size="lg" className="w-full">
                    Start interview
                  </Button>
                )}
              </div>
              <p className="mt-3 text-[12.5px] leading-relaxed text-zinc-500">You can skip questions and end early. The final report is written once you finish.</p>
            </Card>
            {loading && <AiWorking title="Preparing your interview" steps={['Reading the role', 'Setting difficulty', 'Writing questions']} />}
            {error && <ErrorState error={error} onRetry={start} title="Could not generate questions — your settings are kept" />}
          </div>
        </div>
      </form>
    </>
  );
}
