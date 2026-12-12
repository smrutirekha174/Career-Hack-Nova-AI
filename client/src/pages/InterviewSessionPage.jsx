import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Send, ArrowRight, ArrowLeft, Flag, MessageSquareText, Bot, CheckCircle2, Circle, Lightbulb } from 'lucide-react';
import { PageHeader } from '../layouts/AppLayout';
import { Card } from '../components/ui/Card';
import Button from '../components/ui/Button';
import { Badge, ScoreBadge } from '../components/ui/Score';
import { Avatar } from '../components/ProfileMenu';
import { AiWorking, ErrorState, Skeleton, EmptyState } from '../components/ui/Feedback';
import FeedbackPanel from '../components/interview/FeedbackPanel';
import FinalReport from '../components/interview/FinalReport';
import { interviewService } from '../services/interviewService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { LABELS } from '../utils/format';

const ANSWER_MAX = 4000;
// Drafts are kept in sessionStorage so a failed request or refresh never loses the user's answer.
const draftKey = (id, i) => `interview-draft:${id}:${i}`;
const readDraft = (id, i) => {
  try {
    return sessionStorage.getItem(draftKey(id, i)) || '';
  } catch {
    return '';
  }
};
const writeDraft = (id, i, v) => {
  try {
    if (v) sessionStorage.setItem(draftKey(id, i), v);
    else sessionStorage.removeItem(draftKey(id, i));
  } catch {
    /* storage unavailable */
  }
};

function InterviewerBubble({ question, index, total }) {
  return (
    <div className="flex gap-3 animate-slide-up">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-400 to-brand-600 text-white shadow-[0_0_20px_-4px_rgb(124_102_245/0.7)]" aria-hidden>
        <Bot className="h-[18px] w-[18px]" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="mb-1.5 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-medium text-slate-300">AI Interviewer</span>
          <span className="text-slate-600">·</span>
          <span className="text-slate-500">
            Question {index + 1} of {total}
          </span>
          <Badge tone="indigo">{LABELS[question.category] || question.category}</Badge>
          {question.focus && <Badge>{question.focus}</Badge>}
        </div>
        <div className="rounded-2xl rounded-tl-md border border-white/[0.08] bg-ink-800/80 px-5 py-4">
          <p className="text-[16px] font-medium leading-relaxed text-slate-50 sm:text-[17px]">{question.text}</p>
        </div>
      </div>
    </div>
  );
}

function UserBubble({ name, text }) {
  return (
    <div className="flex flex-row-reverse gap-3 animate-slide-up">
      <Avatar name={name} size="h-9 w-9 text-sm" />
      <div className="min-w-0 max-w-[85%]">
        <p className="mb-1.5 text-right text-xs font-medium text-slate-400">You</p>
        <div className="rounded-2xl rounded-tr-md border border-brand-400/20 bg-brand-500/[0.10] px-5 py-3.5">
          <p className="whitespace-pre-wrap text-[14px] leading-relaxed text-slate-100">{text}</p>
        </div>
      </div>
    </div>
  );
}

function ProgressPanel({ session, index, onSelect, disabled }) {
  return (
    <Card className="!p-4">
      <p className="eyebrow mb-3 px-1">Questions</p>
      <ol className="space-y-1">
        {session.questions.map((q, i) => {
          const active = i === index;
          return (
            <li key={i}>
              <button
                onClick={() => onSelect(i)}
                disabled={disabled}
                aria-current={active ? 'step' : undefined}
                className={`flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left text-[13px] transition ${active ? 'bg-white/[0.06] text-white' : 'text-slate-400 hover:bg-white/[0.03] hover:text-slate-200'}`}
              >
                {q.answer ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-label="Answered" /> : <Circle className={`h-4 w-4 shrink-0 ${active ? 'text-brand-300' : 'text-slate-600'}`} aria-label="Not answered" />}
                <span className="line-clamp-1 flex-1">
                  {i + 1}. {q.text}
                </span>
                {q.feedback && <ScoreBadge score={q.feedback.score} />}
              </button>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}

export default function InterviewSessionPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const [session, setSession] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [finishing, setFinishing] = useState(false);
  const [finishError, setFinishError] = useState(null);

  const load = useCallback(async () => {
    setLoadError(null);
    try {
      const s = await interviewService.get(id);
      setSession(s);
      const firstOpen = s.questions.findIndex((q) => !q.answer);
      const start = firstOpen === -1 ? s.questions.length - 1 : firstOpen;
      setIndex(start);
      setAnswer(readDraft(id, start));
    } catch (err) {
      setLoadError(err);
    }
  }, [id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- data fetching on mount
    load();
  }, [load]);

  const goTo = (i) => {
    setIndex(i);
    setAnswer(readDraft(id, i));
    setSubmitError(null);
  };

  const question = session?.questions[index];
  const answeredCount = useMemo(() => session?.questions.filter((q) => q.answer).length || 0, [session]);
  const total = session?.questions.length || 0;
  const isLast = index === total - 1;
  const wordCount = answer.trim().split(/\s+/).filter(Boolean).length;

  const submit = async (e) => {
    e?.preventDefault();
    if (wordCount < 3) {
      setSubmitError({ message: 'Write at least a few words so the coach can give useful feedback.' });
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await interviewService.answer(id, index, answer.trim());
      setSession(res.interview);
      writeDraft(id, index, '');
    } catch (err) {
      setSubmitError(err); // answer stays in the textarea and in sessionStorage
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const finish = async () => {
    setFinishing(true);
    setFinishError(null);
    try {
      const s = await interviewService.complete(id);
      setSession(s);
      toast.success('Interview complete — here is your report');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setFinishError(err);
      toast.error(err.message);
    } finally {
      setFinishing(false);
    }
  };

  if (loadError)
    return loadError.status === 404 ? (
      <EmptyState icon={MessageSquareText} title="Interview not found" description="It may have been deleted, or it belongs to another account." action={<Link className="text-sm font-medium text-brand-300" to="/interview">Start a new interview</Link>} />
    ) : (
      <ErrorState error={loadError} onRetry={load} title="Could not load interview" />
    );

  if (!session)
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-72" />
        <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
          <Skeleton className="h-96" />
          <Skeleton className="h-72" />
        </div>
      </div>
    );

  if (session.status === 'completed') {
    return (
      <>
        <PageHeader eyebrow="Interview complete" title="Your interview report" description={`${session.role} · ${LABELS[session.config.interviewType]} interview · ${LABELS[session.config.difficulty]}`} />
        <FinalReport session={session} />
      </>
    );
  }

  const pct = Math.round((answeredCount / total) * 100);

  return (
    <>
      <PageHeader
        eyebrow={`${LABELS[session.config.interviewType]} interview · ${LABELS[session.config.experienceLevel]} · ${LABELS[session.config.difficulty]}`}
        title={session.role}
        actions={
          <Button variant="secondary" icon={Flag} loading={finishing} disabled={!answeredCount || submitting} onClick={finish} title={answeredCount ? '' : 'Answer at least one question first'}>
            {answeredCount === total ? 'Get final report' : 'End & get report'}
          </Button>
        }
      />

      <div className="mb-6">
        <div className="mb-2 flex items-center justify-between text-[13px]">
          <span className="text-slate-400">
            Question <span className="font-semibold text-white">{index + 1}</span> of {total}
          </span>
          <span className="tabular text-slate-500">
            {answeredCount}/{total} answered · {pct}%
          </span>
        </div>
        <div className="flex gap-1.5" role="tablist" aria-label="Questions">
          {session.questions.map((q, i) => (
            <button
              key={i}
              role="tab"
              aria-selected={i === index}
              aria-label={`Question ${i + 1}${q.answer ? ' (answered)' : ''}`}
              disabled={submitting}
              onClick={() => goTo(i)}
              className={`h-1.5 flex-1 rounded-full transition-colors ${i === index ? 'bg-brand-400 shadow-[0_0_10px_rgb(155_135_255/0.7)]' : q.answer ? 'bg-emerald-400/60' : 'bg-white/[0.08] hover:bg-white/[0.16]'}`}
            />
          ))}
        </div>
      </div>

      {finishing && (
        <div className="mb-5">
          <AiWorking title="Writing your final report" steps={['Reviewing every answer', 'Computing your breakdown', 'Building your study plan']} />
        </div>
      )}
      {finishError && (
        <div className="mb-5">
          <ErrorState error={finishError} onRetry={finish} title="Could not generate the report — your answers are saved" />
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[1fr_290px]">
        {/* Interview room */}
        <section key={index} className="surface space-y-6 p-4 sm:p-6" aria-label="Interview conversation">
          <InterviewerBubble question={question} index={index} total={total} />

          {question.answer && question.feedback ? (
            <>
              <UserBubble name={user?.name} text={question.answer} />
              <div className="border-t border-white/[0.06] pt-6">
                <p className="eyebrow mb-4 flex items-center gap-2 !text-brand-300/90">
                  <Bot className="h-3.5 w-3.5" aria-hidden /> Coach feedback
                </p>
                <FeedbackPanel feedback={question.feedback} />
              </div>
              <div className="flex flex-wrap justify-between gap-2 border-t border-white/[0.06] pt-5">
                <Button variant="ghost" icon={ArrowLeft} disabled={index === 0} onClick={() => goTo(index - 1)}>
                  Previous
                </Button>
                {isLast ? (
                  <Button icon={Flag} loading={finishing} onClick={finish}>
                    Finish interview
                  </Button>
                ) : (
                  <Button iconRight={ArrowRight} onClick={() => goTo(index + 1)}>
                    Next question
                  </Button>
                )}
              </div>
            </>
          ) : (
            <form onSubmit={submit} className="space-y-3">
              {question.category === 'behavioral' && (
                <p className="flex items-center gap-2 rounded-lg bg-amber-400/[0.06] px-3 py-2 text-xs text-amber-200/80">
                  <Lightbulb className="h-3.5 w-3.5 shrink-0" aria-hidden /> Tip: structure your answer with STAR — Situation, Task, Action, Result.
                </p>
              )}
              <div className="rounded-xl border border-white/[0.09] bg-ink-950/50 transition focus-within:border-brand-400/60 focus-within:ring-4 focus-within:ring-brand-500/15">
                <label htmlFor="answer" className="sr-only">
                  Your answer
                </label>
                <textarea
                  id="answer"
                  value={answer}
                  maxLength={ANSWER_MAX}
                  disabled={submitting}
                  onChange={(e) => {
                    setAnswer(e.target.value);
                    writeDraft(id, index, e.target.value);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) submit(e);
                  }}
                  placeholder="Type your answer as you would say it in the interview…"
                  className="block min-h-44 w-full resize-y rounded-t-xl bg-transparent px-4 py-3.5 text-[14px] leading-relaxed text-slate-100 placeholder:text-slate-500 focus:outline-none disabled:opacity-60"
                />
                <div className="flex flex-wrap items-center gap-2 border-t border-white/[0.06] px-3 py-2.5">
                  <span className="tabular text-xs text-slate-500">
                    {wordCount} words · {answer.length}/{ANSWER_MAX}
                  </span>
                  <span className="hidden text-xs text-slate-600 sm:inline">· Ctrl/⌘ + Enter to send</span>
                  <div className="ml-auto flex gap-2">
                    {!isLast && (
                      <Button variant="ghost" size="sm" disabled={submitting} onClick={() => goTo(index + 1)}>
                        Skip
                      </Button>
                    )}
                    <Button type="submit" size="sm" icon={Send} loading={submitting}>
                      Submit answer
                    </Button>
                  </div>
                </div>
              </div>
              {submitError && <ErrorState error={submitError} onRetry={wordCount >= 3 ? submit : undefined} title="Your answer was not lost" />}
              {submitting && <AiWorking title="The coach is evaluating your answer" />}
              <div className="flex">
                <Button variant="ghost" size="sm" icon={ArrowLeft} disabled={index === 0 || submitting} onClick={() => goTo(index - 1)}>
                  Previous question
                </Button>
              </div>
            </form>
          )}
        </section>

        {/* Progress side panel */}
        <aside className="hidden lg:block">
          <div className="space-y-4 lg:sticky lg:top-20">
            <ProgressPanel session={session} index={index} onSelect={goTo} disabled={submitting} />
            <Card className="!p-4 text-[13px]">
              <p className="eyebrow mb-2">How it works</p>
              <p className="leading-relaxed text-slate-400">Answer each question in writing. The coach scores relevance, clarity, communication and technical accuracy, then suggests an improved version of your answer.</p>
            </Card>
          </div>
        </aside>
      </div>
    </>
  );
}
